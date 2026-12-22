<?php

namespace App\Filament\Resources\Hospitals;

use App\Filament\Resources\Hospitals\Pages\ManageHospitals;
use App\Models\Hospital;
use App\Support\GeoPoint;
use BackedEnum;
use Filament\Actions\EditAction;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Support\Arr;
use UnitEnum;

/**
 * Hospitals customers can pick as a destination. Switched off instead of deleted.
 */
class HospitalResource extends Resource
{
    protected static ?string $model = Hospital::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedBuildingOffice2;

    protected static string|UnitEnum|null $navigationGroup = 'Booking options';

    protected static ?int $navigationSort = 3;

    protected static ?string $recordTitleAttribute = 'name';

    public static function form(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextInput::make('name')->required()->maxLength(255),
                TextInput::make('phone')->tel()->maxLength(32),
                TextInput::make('address')->required()->maxLength(255)->columnSpanFull(),
                Grid::make(2)->columnSpanFull()->schema([
                    TextInput::make('lat')
                        ->label('Latitude')
                        ->numeric()
                        ->minValue(-90)
                        ->maxValue(90)
                        ->required(),
                    TextInput::make('lng')
                        ->label('Longitude')
                        ->numeric()
                        ->minValue(-180)
                        ->maxValue(180)
                        ->required(),
                ]),
                Toggle::make('is_active')->label('Shown to customers')->default(true),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('name')
            ->columns([
                TextColumn::make('name')->searchable(),
                TextColumn::make('address')->searchable()->limit(50)->color('gray'),
                TextColumn::make('phone'),
                IconColumn::make('is_active')->label('Shown')->boolean(),
            ])
            ->filters([
                TernaryFilter::make('is_active')->label('Shown to customers'),
            ])
            ->recordActions([
                EditAction::make()
                    ->mutateRecordDataUsing(fn (array $data, Hospital $record): array => [...Arr::except($data, 'location'), ...$record->location->toArray()])
                    ->mutateDataUsing(fn (array $data): array => self::withLocation($data)),
            ]);
    }

    /**
     * Turns the form's latitude and longitude fields into the location column.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public static function withLocation(array $data): array
    {
        $data['location'] = new GeoPoint((float) $data['lat'], (float) $data['lng']);
        unset($data['lat'], $data['lng']);

        return $data;
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageHospitals::route('/'),
        ];
    }
}
