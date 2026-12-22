<?php

namespace App\Filament\Resources\Bookings;

use App\Enums\BookingStatus;
use App\Filament\Resources\Bookings\Pages\ListBookings;
use App\Filament\Resources\Bookings\Pages\ViewBooking;
use App\Filament\Resources\Bookings\Schemas\BookingInfolist;
use App\Filament\Resources\Bookings\Tables\BookingsTable;
use App\Models\Booking;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Bookings come from customers. Staff never edit them directly: every change goes through
 * the actions on the view page, which call App\Services\BookingWorkflow.
 */
class BookingResource extends Resource
{
    protected static ?string $model = Booking::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClipboardDocumentList;

    protected static ?int $navigationSort = 1;

    /**
     * @return list<string>
     */
    public static function getGloballySearchableAttributes(): array
    {
        return ['customer.name', 'customer.email', 'customer.phone', 'event_name', 'pickup_address'];
    }

    /**
     * A booking reference ("AAML-000012", "aaml12" or just "12") finds that booking. The reference
     * is built from the id, so it isn't a column the normal search could match.
     *
     * @param  Builder<Model>  $query
     */
    protected static function applyGlobalSearchAttributeConstraints(Builder $query, string $search): void
    {
        if (preg_match('/^\s*(?:aaml-?)?0*(\d{1,9})\s*$/i', $search, $match) === 1) {
            $query->whereKey((int) $match[1]);

            return;
        }

        parent::applyGlobalSearchAttributeConstraints($query, $search);
    }

    /**
     * @return Builder<Model>
     */
    public static function getGlobalSearchEloquentQuery(): Builder
    {
        return parent::getGlobalSearchEloquentQuery()->with('customer');
    }

    public static function getGlobalSearchResultTitle(Model $record): string
    {
        abort_unless($record instanceof Booking, 500);

        return $record->reference.' · '.($record->event_name ?? $record->type->label());
    }

    /**
     * @return array<string, string>
     */
    public static function getGlobalSearchResultDetails(Model $record): array
    {
        abort_unless($record instanceof Booking, 500);

        return [
            'Customer' => $record->customer->name,
            'Status' => $record->status->label(),
        ];
    }

    public static function getNavigationBadge(): ?string
    {
        $waiting = Booking::query()->where('status', BookingStatus::Requested)->count();

        return $waiting > 0 ? (string) $waiting : null;
    }

    public static function getNavigationBadgeTooltip(): ?string
    {
        return 'Requests waiting for a quote';
    }

    public static function infolist(Schema $schema): Schema
    {
        return BookingInfolist::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return BookingsTable::configure($table);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getPages(): array
    {
        return [
            'index' => ListBookings::route('/'),
            'view' => ViewBooking::route('/{record}'),
        ];
    }
}
