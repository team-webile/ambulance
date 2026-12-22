<?php

namespace App\Filament\Resources\Drivers;

use App\Enums\AssignmentStatus;
use App\Enums\UserRole;
use App\Filament\Resources\Drivers\Pages\ManageDrivers;
use App\Filament\Support\AccountFields;
use App\Models\User;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use UnitEnum;

/**
 * Driver accounts. Drivers can't sign themselves up: an admin creates them here.
 */
class DriverResource extends Resource
{
    protected static ?string $model = User::class;

    protected static ?string $slug = 'drivers';

    protected static ?string $modelLabel = 'driver';

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedIdentification;

    protected static string|UnitEnum|null $navigationGroup = 'Fleet';

    protected static ?int $navigationSort = 2;

    protected static ?string $recordTitleAttribute = 'name';

    protected static bool $isGloballySearchable = false;

    /**
     * @return Builder<Model>
     */
    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->where('role', UserRole::Driver->value);
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components(AccountFields::fields(withPassword: true));
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('name')
            ->modifyQueryUsing(fn (Builder $query) => $query->withCount([
                'assignments as upcoming_jobs' => fn (Builder $query) => $query->whereIn('status', AssignmentStatus::values(AssignmentStatus::active())),
            ]))
            ->columns([
                TextColumn::make('name')->weight('semibold')->description(fn (User $record) => $record->email)->searchable(['name', 'email']),
                TextColumn::make('phone')->placeholder('-'),
                IconColumn::make('on_duty')->label('On duty')->boolean(),
                TextColumn::make('upcoming_jobs')->label('Open jobs')->alignCenter(),
                AccountFields::activeColumn(),
            ])
            ->filters([
                TernaryFilter::make('on_duty')->label('On duty'),
                TernaryFilter::make('is_active')->label('Active'),
            ])
            ->recordActions([
                EditAction::make()->after(fn (User $record, array $data) => AccountFields::afterSave($record, $data)),
                AccountFields::toggleActiveAction(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageDrivers::route('/'),
        ];
    }
}
