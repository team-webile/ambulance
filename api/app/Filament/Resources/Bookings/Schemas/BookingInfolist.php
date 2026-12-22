<?php

namespace App\Filament\Resources\Bookings\Schemas;

use App\Enums\AssignmentStatus;
use App\Enums\BookingStatus;
use App\Enums\BookingType;
use App\Filament\Support\BookingDisplay;
use App\Models\Booking;
use Filament\Infolists\Components\RepeatableEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class BookingInfolist
{
    public static function configure(Schema $schema): Schema
    {
        $isEvent = fn (Booking $record): bool => $record->type === BookingType::Event;

        return $schema
            ->columns(3)
            ->components([
                Grid::make(1)->columnSpan(2)->schema([
                    Section::make('Request')
                        ->columns(3)
                        ->schema([
                            TextEntry::make('reference')->label('Booking')->weight('bold'),
                            TextEntry::make('type')->formatStateUsing(fn (BookingType $state) => $state->label()),
                            TextEntry::make('status')
                                ->badge()
                                ->formatStateUsing(fn (BookingStatus $state) => $state->label())
                                ->color(fn (BookingStatus $state) => BookingDisplay::statusColor($state)),
                            TextEntry::make('starts_at')->label('Starts')->dateTime('D, M j, Y g:i A'),
                            TextEntry::make('ends_at')->label('Ends')->dateTime('D, M j, Y g:i A')->visible($isEvent),
                            TextEntry::make('ambulance_count')->label('Ambulances'),
                            TextEntry::make('created_at')->label('Requested')->since(),
                        ]),

                    Section::make('Crew')
                        ->description(fn (Booking $record) => $record->assignments->where('status', '!=', AssignmentStatus::Cancelled)->count()
                            .' of '.$record->ambulance_count.' assigned')
                        ->visible(fn (Booking $record) => $record->assignments->isNotEmpty()
                            || in_array($record->status, [BookingStatus::Confirmed, BookingStatus::Assigned, BookingStatus::InProgress], true))
                        ->schema([
                            RepeatableEntry::make('assignments')
                                ->hiddenLabel()
                                ->placeholder('No crew yet. Use "Assign crew".')
                                ->table([
                                    RepeatableEntry\TableColumn::make('Ambulance'),
                                    RepeatableEntry\TableColumn::make('Driver'),
                                    RepeatableEntry\TableColumn::make('Status'),
                                    RepeatableEntry\TableColumn::make('Started'),
                                    RepeatableEntry\TableColumn::make('Finished'),
                                ])
                                ->schema([
                                    TextEntry::make('ambulance.call_sign')->weight('semibold'),
                                    TextEntry::make('driver.name'),
                                    TextEntry::make('status')
                                        ->badge()
                                        ->formatStateUsing(fn (AssignmentStatus $state) => $state->label())
                                        ->color(fn (AssignmentStatus $state) => BookingDisplay::assignmentColor($state)),
                                    TextEntry::make('started_at')->dateTime('M j g:i A')->placeholder('-'),
                                    TextEntry::make('completed_at')->dateTime('M j g:i A')->placeholder('-'),
                                ]),
                        ]),

                    Section::make('Where')
                        ->columns(2)
                        ->schema([
                            TextEntry::make('pickup_address')
                                ->label(fn (Booking $record) => $record->type === BookingType::Event ? 'Venue' : 'Pickup')
                                ->columnSpanFull(),
                            TextEntry::make('dropoff_address')->label('Drop-off')->columnSpanFull()->hidden($isEvent),
                            TextEntry::make('distance_m')
                                ->label('Distance')
                                ->formatStateUsing(fn (?int $state) => BookingDisplay::distance($state))
                                ->placeholder('Not available')
                                ->hidden($isEvent),
                            TextEntry::make('duration_s')
                                ->label('Drive time')
                                ->formatStateUsing(fn (?int $state) => BookingDisplay::duration($state))
                                ->placeholder('Not available')
                                ->hidden($isEvent),
                        ]),

                    Section::make('Patient')
                        ->columns(2)
                        ->hidden($isEvent)
                        ->schema([
                            TextEntry::make('patient_name')->label('Name')->placeholder('Same as customer'),
                            TextEntry::make('patient_phone')->label('Phone')->placeholder('-'),
                        ]),

                    Section::make('Event')
                        ->columns(3)
                        ->visible($isEvent)
                        ->schema([
                            TextEntry::make('event_name')->label('Name'),
                            TextEntry::make('eventCategory.name')->label('Category'),
                            TextEntry::make('expected_attendees')->label('Expected attendees')->numeric()->placeholder('-'),
                        ]),

                    Section::make('Needs')
                        ->schema([
                            RepeatableEntry::make('selectedAddons')
                                ->label('Add-ons')
                                ->placeholder('None')
                                ->table([
                                    RepeatableEntry\TableColumn::make('Add-on'),
                                    RepeatableEntry\TableColumn::make('Quantity'),
                                ])
                                ->schema([
                                    TextEntry::make('addon.name'),
                                    TextEntry::make('quantity'),
                                ]),
                            TextEntry::make('notes')->placeholder('No notes')->columnSpanFull(),
                        ]),
                ]),

                Grid::make(1)->columnSpan(1)->schema([
                    Section::make('Customer')
                        ->schema([
                            TextEntry::make('customer.name')->label('Name'),
                            TextEntry::make('customer.email')->label('Email')->copyable(),
                            TextEntry::make('customer.phone')->label('Phone')->copyable()->placeholder('-'),
                        ]),

                    Section::make('Quote')
                        ->schema([
                            TextEntry::make('quote_amount_cents')
                                ->label('Amount')
                                ->money('usd', divideBy: 100)
                                ->size('lg')
                                ->weight('bold')
                                ->placeholder('Not quoted yet'),
                            TextEntry::make('quote_note')->label('Note to customer')->placeholder('-'),
                            TextEntry::make('quoted_at')
                                ->label('Sent')
                                ->dateTime('M j, Y g:i A')
                                ->suffix(fn (Booking $record) => $record->quotedBy ? ' by '.$record->quotedBy->name : '')
                                ->visible(fn (Booking $record) => $record->quoted_at !== null),
                            TextEntry::make('quote_expires_at')
                                ->label('Valid until')
                                ->dateTime('M j, Y g:i A')
                                ->color(fn (Booking $record) => $record->status === BookingStatus::Quoted && $record->quoteHasExpired() ? 'danger' : null)
                                ->suffix(fn (Booking $record) => $record->status === BookingStatus::Quoted && $record->quoteHasExpired() ? ' (expired: send a new quote)' : '')
                                ->visible(fn (Booking $record) => $record->quote_expires_at !== null && $record->status === BookingStatus::Quoted),
                            TextEntry::make('decline_reason')->label('Declined because')->visible(fn (Booking $record) => $record->decline_reason !== null),
                            TextEntry::make('cancel_reason')->label('Cancelled because')->placeholder('No reason given')
                                ->visible(fn (Booking $record) => $record->status === BookingStatus::Cancelled),
                        ]),

                    Section::make('Payment')
                        ->visible(fn (Booking $record) => $record->quote_amount_cents !== null)
                        ->schema([
                            TextEntry::make('payment_state')
                                ->label('Status')
                                ->badge()
                                ->state(fn (Booking $record) => BookingDisplay::paymentState($record))
                                ->color(fn (string $state) => match ($state) {
                                    'Paid' => 'success',
                                    'Refunded' => 'gray',
                                    default => 'warning',
                                }),
                            TextEntry::make('settledPayment.amount_cents')->label('Amount paid')->money('usd', divideBy: 100)
                                ->visible(fn (Booking $record) => $record->settledPayment !== null),
                            TextEntry::make('settledPayment.paid_at')->label('Paid')->dateTime('M j, Y g:i A')
                                ->visible(fn (Booking $record) => $record->settledPayment !== null),
                            TextEntry::make('settledPayment.refunded_at')
                                ->label('Refunded')
                                ->visible(fn (Booking $record) => $record->settledPayment?->refunded_at !== null)
                                ->dateTime('M j, Y g:i A')
                                ->suffix(fn (Booking $record) => $record->settledPayment?->refundedBy ? ' by '.$record->settledPayment->refundedBy->name : ''),
                            TextEntry::make('settledPayment.stripe_payment_intent_id')->label('Stripe payment')->copyable()
                                ->visible(fn (Booking $record) => $record->settledPayment !== null),
                        ]),
                    Section::make('History')
                        ->schema([
                            RepeatableEntry::make('history')
                                ->hiddenLabel()
                                ->contained(false)
                                ->schema([
                                    TextEntry::make('to_status')
                                        ->hiddenLabel()
                                        ->weight('bold')
                                        ->formatStateUsing(fn (string $state) => BookingStatus::from($state)->label()),
                                    TextEntry::make('created_at')
                                        ->hiddenLabel()
                                        ->dateTime('M j, Y g:i A')
                                        ->suffix(fn ($record) => $record->actor ? ' by '.$record->actor->name : '')
                                        ->color('gray'),
                                    TextEntry::make('note')->hiddenLabel()->visible(fn ($state) => filled($state)),
                                ]),
                        ]),
                ]),
            ]);
    }
}
