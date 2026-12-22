<?php

namespace App\Filament\Resources\Bookings\Pages;

use App\Enums\BookingStatus;
use App\Filament\Resources\Bookings\BookingResource;
use Filament\Resources\Pages\ListRecords;
use Filament\Schemas\Components\Tabs\Tab;
use Illuminate\Database\Eloquent\Builder;

class ListBookings extends ListRecords
{
    protected static string $resource = BookingResource::class;

    /**
     * @return array<string, Tab>
     */
    public function getTabs(): array
    {
        $tab = fn (string $label, array $statuses) => Tab::make($label)
            ->modifyQueryUsing(fn (Builder $query) => $query->whereIn('status', $statuses));

        return [
            'needs_quote' => $tab('Needs quote', [BookingStatus::Requested])
                ->badge(fn () => BookingResource::getNavigationBadge()),
            'awaiting_payment' => $tab('Awaiting payment', [BookingStatus::Quoted]),
            'upcoming' => $tab('Confirmed', [BookingStatus::Confirmed, BookingStatus::Assigned]),
            'in_progress' => $tab('In progress', [BookingStatus::InProgress]),
            'closed' => $tab('Closed', BookingStatus::finished()),
            'all' => Tab::make('All'),
        ];
    }
}
