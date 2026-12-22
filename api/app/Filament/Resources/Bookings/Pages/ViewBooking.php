<?php

namespace App\Filament\Resources\Bookings\Pages;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Exceptions\InvalidBookingTransition;
use App\Filament\Resources\Bookings\BookingResource;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\User;
use App\Services\BookingWorkflow;
use App\Services\Payments\PaymentWorkflow;
use Closure;
use Filament\Actions\Action;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ViewRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Throwable;

/**
 * @property Booking $record
 */
class ViewBooking extends ViewRecord
{
    protected static string $resource = BookingResource::class;

    /**
     * Everything the page shows, loaded up front (lazy loading is off outside production).
     */
    private const RELATIONS = [
        'customer',
        'quotedBy',
        'hospital',
        'eventCategory',
        'selectedAddons.addon',
        'history.actor',
        'settledPayment.refundedBy',
    ];

    protected function resolveRecord(int|string $key): Model
    {
        return parent::resolveRecord($key)->load(self::RELATIONS);
    }

    public function getTitle(): string
    {
        return 'Booking '.$this->record->reference;
    }

    protected function getHeaderActions(): array
    {
        return [
            $this->quoteAction(),
            $this->declineAction(),
            $this->cancelAction(),
            $this->refundAction(),
        ];
    }

    private function quoteAction(): Action
    {
        return Action::make('quote')
            ->label(fn () => $this->record->status === BookingStatus::Quoted ? 'Revise quote' : 'Send quote')
            ->icon('heroicon-o-currency-dollar')
            ->visible(fn () => $this->record->status->canMoveTo(BookingStatus::Quoted))
            ->fillForm(fn () => [
                'amount' => $this->record->quote_amount_cents !== null ? $this->record->quote_amount_cents / 100 : null,
                'note' => $this->record->quote_note,
            ])
            ->schema([
                TextInput::make('amount')
                    ->label('Price (USD)')
                    ->prefix('$')
                    ->numeric()
                    ->minValue(1)
                    ->maxValue(1000000)
                    ->step(0.01)
                    ->required(),
                Textarea::make('note')
                    ->label('Note to the customer')
                    ->helperText('Optional. For example, what the price includes.')
                    ->maxLength(1000),
            ])
            ->modalSubmitActionLabel('Send quote')
            ->action(fn (array $data) => $this->run(
                fn (BookingWorkflow $workflow, User $admin) => $workflow->quote(
                    $this->record,
                    $admin,
                    (int) round(((float) $data['amount']) * 100),
                    $data['note'] ?? null,
                ),
                'Quote sent to the customer.',
            ));
    }

    private function declineAction(): Action
    {
        return Action::make('decline')
            ->color('danger')
            ->outlined()
            ->icon('heroicon-o-x-circle')
            ->visible(fn () => $this->record->status->canMoveTo(BookingStatus::Declined))
            ->schema([
                Textarea::make('reason')
                    ->label('Reason (shown to the customer)')
                    ->required()
                    ->maxLength(1000),
            ])
            ->modalSubmitActionLabel('Decline request')
            ->action(fn (array $data) => $this->run(
                fn (BookingWorkflow $workflow, User $admin) => $workflow->decline($this->record, $admin, $data['reason']),
                'Request declined.',
            ));
    }

    private function cancelAction(): Action
    {
        return Action::make('cancel')
            ->label('Cancel booking')
            ->color('gray')
            ->outlined()
            ->visible(fn () => $this->record->status->canMoveTo(BookingStatus::Cancelled))
            ->schema([
                Textarea::make('reason')->label('Reason')->required()->maxLength(1000),
                Toggle::make('refund')
                    ->label(fn () => 'Refund the customer in full ('.$this->paidAmount().')')
                    ->helperText('Turn off to cancel without a refund. You can still refund later.')
                    ->default(true)
                    ->visible(fn () => $this->paidPayment() !== null),
            ])
            ->modalSubmitActionLabel('Cancel booking')
            ->action(function (array $data): void {
                $cancelled = $this->run(
                    fn (BookingWorkflow $workflow, User $admin) => $workflow->cancel($this->record, $admin, $data['reason']),
                    'Booking cancelled.',
                );

                if ($cancelled && ($data['refund'] ?? false) && $this->paidPayment() !== null) {
                    $this->refundPayment();
                }
            });
    }

    /**
     * For a cancelled booking that was paid and not refunded at cancellation.
     */
    private function refundAction(): Action
    {
        return Action::make('refund')
            ->label('Refund payment')
            ->color('danger')
            ->outlined()
            ->icon('heroicon-o-arrow-uturn-left')
            ->visible(fn () => $this->record->status === BookingStatus::Cancelled && $this->paidPayment() !== null)
            ->requiresConfirmation()
            ->modalDescription(fn () => 'Refund '.$this->paidAmount().' to the customer\'s card. This cannot be undone.')
            ->modalSubmitActionLabel('Refund')
            ->action(fn () => $this->refundPayment());
    }

    private function refundPayment(): void
    {
        $payment = $this->paidPayment();
        $admin = Auth::user();
        abort_unless($admin instanceof User, 403);

        if ($payment === null) {
            return;
        }

        try {
            app(PaymentWorkflow::class)->refund($payment, $admin);
        } catch (Throwable $e) {
            report($e);
            Notification::make()->danger()->title('Refund failed')
                ->body('Stripe said: '.$e->getMessage().' Use "Refund payment" to try again.')
                ->persistent()
                ->send();

            return;
        }

        $this->record->refresh()->load(self::RELATIONS);
        Notification::make()->success()->title('Payment refunded.')->body('The customer gets the money back in 5 to 10 business days.')->send();
    }

    private function paidPayment(): ?Payment
    {
        $payment = $this->record->settledPayment()->first();

        return $payment?->status === PaymentStatus::Paid ? $payment : null;
    }

    private function paidAmount(): string
    {
        return '$'.number_format(($this->paidPayment()->amount_cents ?? 0) / 100, 2);
    }

    /**
     * @param  Closure(BookingWorkflow, User): mixed  $step
     */
    private function run(Closure $step, string $successMessage): bool
    {
        $admin = Auth::user();
        abort_unless($admin instanceof User, 403);

        try {
            $step(app(BookingWorkflow::class), $admin);
        } catch (InvalidBookingTransition $e) {
            Notification::make()->danger()->title('Not possible')->body($e->getMessage())->send();

            return false;
        }

        $this->record->refresh()->load(self::RELATIONS);
        Notification::make()->success()->title($successMessage)->send();

        return true;
    }
}
