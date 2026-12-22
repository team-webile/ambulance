{{-- Shared by FleetMap and CrewMap (App\Filament\Widgets\Concerns\HasLiveMap). --}}
<x-filament-widgets::widget>
    <x-filament::section :heading="$heading">
        <div wire:poll.10s="refreshMap" class="aaml-live-map">
            @if ($browserKey)
                <div
                    wire:ignore
                    x-data="aamlLiveMap({ key: @js($browserKey), markers: @js($mapMarkers), places: @js($places) })"
                    x-on:aaml-live-map.window="if ($event.detail.id === @js($this->getId())) update($event.detail.markers)"
                    class="aaml-live-map__canvas"
                ></div>
            @endif

            @if (count($markers) === 0)
                <p class="aaml-live-map__empty">{{ $emptyMessage }}</p>
            @else
                <ul class="aaml-live-map__list">
                    @foreach ($markers as $marker)
                        <li class="aaml-live-map__row" wire:key="{{ $marker['id'] }}">
                            <span @class(['aaml-live-map__dot', 'is-stale' => $marker['stale']])></span>
                            <div class="aaml-live-map__who">
                                @if ($marker['url'])
                                    <a href="{{ $marker['url'] }}" class="aaml-live-map__title">{{ $marker['title'] }}</a>
                                @else
                                    <span class="aaml-live-map__title">{{ $marker['title'] }}</span>
                                @endif
                                <span class="aaml-live-map__sub">{{ $marker['subtitle'] }}</span>
                            </div>
                            <div class="aaml-live-map__seen">
                                @if ($marker['lat'] !== null)
                                    <span>{{ $marker['stale'] ? 'Last seen' : 'Updated' }} {{ $marker['seen'] }}</span>
                                    <a href="https://www.google.com/maps/search/?api=1&query={{ $marker['lat'] }},{{ $marker['lng'] }}" target="_blank" rel="noopener">Open in Maps</a>
                                @else
                                    <span>No position yet</span>
                                @endif
                            </div>
                        </li>
                    @endforeach
                </ul>
            @endif
        </div>
    </x-filament::section>
</x-filament-widgets::widget>
