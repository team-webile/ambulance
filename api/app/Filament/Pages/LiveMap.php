<?php

namespace App\Filament\Pages;

use App\Filament\Widgets\FleetMap;
use BackedEnum;
use Filament\Pages\Page;
use Filament\Support\Icons\Heroicon;
use UnitEnum;

class LiveMap extends Page
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedMap;

    protected static string|UnitEnum|null $navigationGroup = 'Fleet';

    protected static ?string $navigationLabel = 'Live map';

    protected static ?int $navigationSort = 0;

    protected static ?string $title = 'Live map';

    protected function getHeaderWidgets(): array
    {
        return [FleetMap::class];
    }

    public function getHeaderWidgetsColumns(): int|array
    {
        return 1;
    }
}
