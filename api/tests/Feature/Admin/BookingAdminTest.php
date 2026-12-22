<?php

use App\Enums\BookingStatus;
use App\Enums\BookingType;
use App\Filament\Resources\Bookings\BookingResource;
use App\Filament\Resources\Bookings\Pages\ListBookings;
use App\Filament\Resources\Bookings\Pages\ViewBooking;
use App\Models\Addon;
use App\Models\EventCategory;
use App\Models\User;
use App\Services\BookingWorkflow;
use Livewire\Livewire;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->actingAs($this->admin);
    $this->customer = User::factory()->create(['name' => 'Jane Customer']);
});

it('opens on requests that need a quote, with tabs for the rest', function () {
    $waiting = makeBooking($this->customer);
    $quoted = makeBooking($this->customer);
    app(BookingWorkflow::class)->quote($quoted, $this->admin, 10000);

    $page = Livewire::test(ListBookings::class)->assertOk()->assertSee('Jane Customer');
    $shown = fn () => $page->instance()->getTableRecords()->modelKeys();

    expect($page->get('activeTab'))->toBe('needs_quote')
        ->and($shown())->toBe([$waiting->id]);

    $page->set('activeTab', 'awaiting_payment');
    expect($shown())->toBe([$quoted->id]);

    $page->set('activeTab', 'all');
    expect($shown())->toEqualCanonicalizing([$waiting->id, $quoted->id]);
});

it('shows a patient transport booking in full', function () {
    $booking = makeBooking($this->customer, ['patient_name' => 'John Patient', 'notes' => 'Second floor']);
    $booking->addons()->attach(Addon::query()->create(['name' => 'Oxygen'])->id, ['quantity' => 2]);
    app(BookingWorkflow::class)->recordCreated($booking, $this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->assertOk()
        ->assertSee($booking->reference)
        ->assertSee('Jane Customer')
        ->assertSee('John Patient')
        ->assertSee('Oxygen')
        ->assertSee('Second floor')
        ->assertSee('Awaiting quote');
});

it('shows an event booking in full', function () {
    $booking = makeBooking($this->customer, [
        'type' => BookingType::Event,
        'ends_at' => now()->addDay()->addHours(5),
        'ambulance_count' => 3,
        'event_category_id' => EventCategory::query()->create(['name' => 'Concert'])->id,
        'event_name' => 'Summer Concert',
    ]);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->assertOk()
        ->assertSee('Summer Concert')
        ->assertSee('Concert')
        ->assertSee('Venue');
});

it('sends a quote in dollars and stores cents', function () {
    $booking = makeBooking($this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->assertActionVisible('quote')
        ->callAction('quote', data: ['amount' => '1250.50', 'note' => 'Includes two medics'])
        ->assertHasNoActionErrors()
        ->assertNotified('Quote sent to the customer.');

    expect($booking->fresh())
        ->status->toBe(BookingStatus::Quoted)
        ->quote_amount_cents->toBe(125050)
        ->quote_note->toBe('Includes two medics')
        ->quoted_by->toBe($this->admin->id);
});

it('validates the quote amount', function () {
    $booking = makeBooking($this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->callAction('quote', data: ['amount' => '0.50'])
        ->assertHasActionErrors(['amount']);

    expect($booking->fresh()->status)->toBe(BookingStatus::Requested);
});

it('declines a request with a reason', function () {
    $booking = makeBooking($this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->callAction('decline', data: ['reason' => 'Outside our service area'])
        ->assertHasNoActionErrors();

    expect($booking->fresh())
        ->status->toBe(BookingStatus::Declined)
        ->decline_reason->toBe('Outside our service area');
});

it('lets staff cancel a paid booking', function () {
    $booking = makeBooking($this->customer);
    $booking->status = BookingStatus::Confirmed;
    $booking->save();

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->assertActionHidden('quote')
        ->assertActionHidden('decline')
        ->callAction('cancel', data: ['reason' => 'Customer called'])
        ->assertHasNoActionErrors();

    expect($booking->fresh()->status)->toBe(BookingStatus::Cancelled);
});

it('offers no actions on a finished booking', function () {
    $booking = makeBooking($this->customer);
    $booking->status = BookingStatus::Completed;
    $booking->save();

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->assertActionHidden('quote')
        ->assertActionHidden('decline')
        ->assertActionHidden('cancel');
});

it('re-checks the booking when the customer changed it while the page was open', function () {
    $booking = makeBooking($this->customer);
    $page = Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->assertActionVisible('quote');

    // The customer cancels while the admin has the page open.
    app(BookingWorkflow::class)->cancel($booking, $this->customer);

    $page->callAction('quote', data: ['amount' => '100'])
        ->assertActionHidden('quote');

    expect($booking->fresh())
        ->status->toBe(BookingStatus::Cancelled)
        ->quote_amount_cents->toBeNull();
});

it('shows a booking with a long history', function () {
    $booking = makeBooking($this->customer);
    $workflow = app(BookingWorkflow::class);
    $workflow->recordCreated($booking, $this->customer);
    $workflow->quote($booking, $this->admin, 10000);
    $workflow->quote($booking, $this->admin, 12000);
    $workflow->cancel($booking, $this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])->assertOk()->assertSee('Cancelled');
});

it('shows times in the business time zone', function () {
    config(['app.admin_timezone' => 'America/New_York']);
    $booking = makeBooking($this->customer, ['starts_at' => '2027-03-01 15:00:00']);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])->assertSee('10:00 AM');
});

it('finds bookings from the sidebar search by reference or customer', function () {
    $booking = makeBooking($this->customer);
    makeBooking(User::factory()->create(['name' => 'Someone Else']));

    $titles = fn (string $search) => BookingResource::getGlobalSearchResults($search)
        ->map(fn ($result) => (string) $result->title)->values()->all();

    expect($titles($booking->reference))->toBe([$booking->reference.' · Patient transport'])
        ->and($titles((string) $booking->id))->toHaveCount(1)
        ->and($titles('Jane'))->toBe([$booking->reference.' · Patient transport']);
});
