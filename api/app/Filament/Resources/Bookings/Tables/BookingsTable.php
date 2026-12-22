<?php

namespace App\Filament\Resources\Bookings\Tables;

use App\Enums\BookingStatus;
use App\Enums\BookingType;
use App\Filament\Support\BookingDisplay;
use App\Models\Booking;
use Filament\Actions\ViewAction;
use Filament\Support\Enums\FontWeight;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class BookingsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('customer'))
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('id')
                    ->label('Booking')
                    ->formatStateUsing(fn (Booking $record): string => $record->reference)
                    ->weight(FontWeight::SemiBold)
                    ->description(fn (Booking $record): string => $record->type->label())
                    ->searchable(query: function (Builder $query, string $search): Builder {
                        $id = (int) preg_replace('/\D/', '', $search);

                        return $id > 0 ? $query->orWhereKey($id) : $query;
                    })
                    ->sortable(),
                TextColumn::make('customer.name')
                    ->label('Customer')
                    ->description(fn (Booking $record): ?string => $record->customer->phone)
                    ->searchable(),
                TextColumn::make('status')
                    ->badge()
                    ->formatStateUsing(fn (BookingStatus $state): string => $state->label())
                    ->color(fn (BookingStatus $state): string => BookingDisplay::statusColor($state)),
                TextColumn::make('starts_at')
                    ->label('When')
                    ->dateTime('M j, Y g:i A')
                    ->sortable(),
                TextColumn::make('pickup_address')
                    ->label('Pickup / venue')
                    ->limit(30)
                    ->tooltip(fn (Booking $record): string => $record->pickup_address),
                TextColumn::make('ambulance_count')
                    ->label('Crews')
                    ->tooltip('Ambulances requested')
                    ->alignCenter(),
                TextColumn::make('quote_amount_cents')
                    ->label('Quote')
                    ->money('usd', divideBy: 100)
                    ->placeholder('-'),
                TextColumn::make('created_at')
                    ->label('Requested')
                    ->since()
                    ->toggleable(isToggledHiddenByDefault: true)
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('type')
                    ->options(collect(BookingType::cases())->mapWithKeys(fn (BookingType $type) => [$type->value => $type->label()])->all()),
            ])
            ->recordActions([
                ViewAction::make(),
            ]);
    }
}
