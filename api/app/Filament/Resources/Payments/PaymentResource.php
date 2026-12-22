<?php

namespace App\Filament\Resources\Payments;

use App\Enums\PaymentStatus;
use App\Filament\Resources\Bookings\BookingResource;
use App\Filament\Resources\Payments\Pages\ListPayments;
use App\Models\Payment;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Resources\Resource;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Read-only list of card payments. Written only by PaymentWorkflow; refunds are made from the booking page.
 */
class PaymentResource extends Resource
{
    protected static ?string $model = Payment::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCreditCard;

    protected static ?int $navigationSort = 2;

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canEdit(Model $record): bool
    {
        return false;
    }

    public static function canDelete(Model $record): bool
    {
        return false;
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('booking.customer'))
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('booking.reference')->label('Booking')->searchable()->weight('medium'),
                TextColumn::make('booking.customer.name')->label('Customer')->searchable(),
                TextColumn::make('amount_cents')->label('Amount')->money('usd', divideBy: 100)->alignEnd(),
                TextColumn::make('status')
                    ->badge()
                    ->formatStateUsing(fn (PaymentStatus $state) => ucfirst($state->value))
                    ->color(fn (PaymentStatus $state) => match ($state) {
                        PaymentStatus::Paid => 'success',
                        PaymentStatus::Refunded => 'warning',
                        PaymentStatus::Failed => 'gray',
                        PaymentStatus::Pending => 'info',
                    }),
                TextColumn::make('paid_at')->dateTime('M j, Y g:i A')->placeholder('-')->sortable(),
                TextColumn::make('refunded_at')->dateTime('M j, Y g:i A')->placeholder('-')->toggleable(),
                TextColumn::make('created_at')->label('Started')->dateTime('M j, Y g:i A')->sortable()->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('status')->options(collect(PaymentStatus::cases())->mapWithKeys(fn (PaymentStatus $s) => [$s->value => ucfirst($s->value)])),
            ])
            ->recordUrl(fn (Payment $record) => BookingResource::getUrl('view', ['record' => $record->booking_id]))
            ->recordActions([
                Action::make('stripe')
                    ->label('Stripe')
                    ->icon(Heroicon::OutlinedArrowTopRightOnSquare)
                    ->url(fn (Payment $record) => $record->stripeDashboardUrl(), shouldOpenInNewTab: true)
                    ->visible(fn (Payment $record) => $record->stripeDashboardUrl() !== null),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListPayments::route('/'),
        ];
    }
}
