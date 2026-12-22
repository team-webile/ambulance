<?php

namespace App\Filament\Widgets;

use App\Enums\BookingStatus;
use App\Filament\Resources\Bookings\BookingResource;
use App\Models\Booking;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

/**
 * What needs the team's attention: each count opens the matching bookings tab.
 */
class BookingStats extends StatsOverviewWidget
{
    protected static ?int $sort = 0;

    protected ?string $pollingInterval = '30s';

    protected static ?bool $isLazyLoaded = false;

    protected function getStats(): array
    {
        $counts = Booking::query()
            ->whereIn('status', [BookingStatus::Requested, BookingStatus::Quoted, BookingStatus::Confirmed])
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $expired = Booking::query()
            ->where('status', BookingStatus::Quoted)
            ->where('quote_expires_at', '<', now())
            ->count();

        $tz = (string) config('app.admin_timezone');
        $today = Booking::query()
            ->whereIn('status', [BookingStatus::Confirmed, BookingStatus::Assigned, BookingStatus::InProgress])
            ->whereBetween('starts_at', [now($tz)->startOfDay()->utc(), now($tz)->endOfDay()->utc()])
            ->count();

        $url = fn (string $tab) => BookingResource::getUrl('index', ['tab' => $tab]);

        return [
            Stat::make('Needs a quote', (int) ($counts[BookingStatus::Requested->value] ?? 0))
                ->description('New requests')
                ->color('warning')
                ->url($url('needs_quote')),
            Stat::make('Awaiting payment', (int) ($counts[BookingStatus::Quoted->value] ?? 0))
                ->description($expired > 0 ? "{$expired} expired: send a new quote" : 'Quotes sent')
                ->color($expired > 0 ? 'danger' : 'gray')
                ->url($url('awaiting_payment')),
            Stat::make('Needs a crew', (int) ($counts[BookingStatus::Confirmed->value] ?? 0))
                ->description('Paid, no crew yet')
                ->color('info')
                ->url($url('upcoming')),
            Stat::make('Jobs today', $today)
                ->description('Confirmed, assigned or under way')
                ->url($url('upcoming')),
        ];
    }
}
