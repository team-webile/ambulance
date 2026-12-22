<?php

namespace App\Filament\Resources\Bookings\Pages;

use App\Enums\BookingStatus;
use App\Exceptions\InvalidBookingTransition;
use App\Filament\Resources\Bookings\BookingResource;
use App\Models\Booking;
use App\Models\User;
use App\Services\BookingWorkflow;
use Closure;
use Filament\Actions\Action;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ViewRecord;
use Illuminate\Support\Facades\Auth;

/**
 * @property Booking $record
 */
class ViewBooking extends ViewRecord
{
    protected static string $resource = BookingResource::class;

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
            ->modalDescription(fn () => in_array($this->record->status, [BookingStatus::Confirmed, BookingStatus::Assigned, BookingStatus::InProgress], true)
                ? 'This booking is paid. Cancelling does not refund the customer.'
                : null)
            ->schema([
                Textarea::make('reason')->label('Reason')->required()->maxLength(1000),
            ])
            ->modalSubmitActionLabel('Cancel booking')
            ->action(fn (array $data) => $this->run(
                fn (BookingWorkflow $workflow, User $admin) => $workflow->cancel($this->record, $admin, $data['reason']),
                'Booking cancelled.',
            ));
    }

    /**
     * @param  Closure(BookingWorkflow, User): mixed  $step
     */
    private function run(Closure $step, string $successMessage): void
    {
        $admin = Auth::user();
        abort_unless($admin instanceof User, 403);

        try {
            $step(app(BookingWorkflow::class), $admin);
        } catch (InvalidBookingTransition $e) {
            Notification::make()->danger()->title('Not possible')->body($e->getMessage())->send();

            return;
        }

        $this->record->refresh();
        Notification::make()->success()->title($successMessage)->send();
    }
}
