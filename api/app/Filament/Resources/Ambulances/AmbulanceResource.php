<?php

namespace App\Filament\Resources\Ambulances;

use App\Enums\AmbulanceStatus;
use App\Enums\AssignmentStatus;
use App\Filament\Resources\Ambulances\Pages\ManageAmbulances;
use App\Filament\Support\BookingDisplay;
use App\Models\Ambulance;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use UnitEnum;

/**
 * The fleet. "On a job" is set by the system while a crew is underway; admins switch between
 * available and out of service.
 */
class AmbulanceResource extends Resource
{
    protected static ?string $model = Ambulance::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedTruck;

    protected static string|UnitEnum|null $navigationGroup = 'Fleet';

    protected static ?int $navigationSort = 1;

    protected static ?string $recordTitleAttribute = 'call_sign';

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('call_sign')
                    ->label('Call sign')
                    ->placeholder('AAML-04')
                    ->required()
                    ->maxLength(50)
                    ->unique(ignoreRecord: true),
                TextInput::make('plate_number')
                    ->label('Plate number')
                    ->required()
                    ->maxLength(50)
                    ->unique(ignoreRecord: true),
                TextInput::make('type')
                    ->datalist(['BLS', 'ALS'])
                    ->helperText('For example BLS or ALS. Internal only.')
                    ->maxLength(50),
                Select::make('status')
                    ->options(collect(AmbulanceStatus::cases())->mapWithKeys(fn (AmbulanceStatus $status) => [$status->value => BookingDisplay::ambulanceStatus($status)])->all())
                    ->disableOptionWhen(fn (string $value) => $value === AmbulanceStatus::OnJob->value)
                    ->default(AmbulanceStatus::Available->value)
                    ->required()
                    ->disabled(fn (?Ambulance $record) => $record?->status === AmbulanceStatus::OnJob)
                    ->helperText(fn (?Ambulance $record) => $record?->status === AmbulanceStatus::OnJob
                        ? 'On a job right now. You can change this once the crew finishes.'
                        : 'Out of service ambulances can\'t be assigned.'),
                Textarea::make('notes')->columnSpanFull()->maxLength(2000),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('call_sign')
            ->modifyQueryUsing(fn (Builder $query) => $query->withCount([
                'assignments as upcoming_jobs' => fn (Builder $query) => $query->where('status', AssignmentStatus::Assigned->value),
            ]))
            ->columns([
                TextColumn::make('call_sign')->label('Call sign')->weight('semibold')->searchable()->sortable(),
                TextColumn::make('plate_number')->label('Plate')->searchable(),
                TextColumn::make('type')->placeholder('-'),
                TextColumn::make('status')
                    ->badge()
                    ->formatStateUsing(fn (AmbulanceStatus $state) => BookingDisplay::ambulanceStatus($state))
                    ->color(fn (AmbulanceStatus $state) => match ($state) {
                        AmbulanceStatus::Available => 'success',
                        AmbulanceStatus::OnJob => 'primary',
                        AmbulanceStatus::OutOfService => 'danger',
                    }),
                TextColumn::make('upcoming_jobs')->label('Upcoming jobs')->alignCenter(),
                TextColumn::make('notes')->limit(40)->color('gray')->placeholder('-'),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->options(collect(AmbulanceStatus::cases())->mapWithKeys(fn (AmbulanceStatus $status) => [$status->value => BookingDisplay::ambulanceStatus($status)])->all()),
            ])
            ->recordActions([
                EditAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageAmbulances::route('/'),
        ];
    }
}
