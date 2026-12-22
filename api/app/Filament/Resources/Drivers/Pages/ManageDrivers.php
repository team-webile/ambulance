<?php

namespace App\Filament\Resources\Drivers\Pages;

use App\Enums\UserRole;
use App\Filament\Resources\Drivers\DriverResource;
use App\Filament\Support\AccountFields;
use Filament\Resources\Pages\ManageRecords;

class ManageDrivers extends ManageRecords
{
    protected static string $resource = DriverResource::class;

    protected function getHeaderActions(): array
    {
        return [
            AccountFields::createAction(UserRole::Driver, 'Add driver'),
        ];
    }
}
