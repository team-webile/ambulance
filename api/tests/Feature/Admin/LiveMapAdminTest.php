<?php

use App\Enums\AssignmentStatus;
use App\Filament\Pages\LiveMap;
use App\Filament\Resources\Bookings\BookingResource;
use App\Filament\Resources\Bookings\Widgets\CrewMap;
use App\Filament\Widgets\FleetMap;
use App\Models\BookingAssignment;
use App\Models\User;
use App\Services\DispatchWorkflow;
use App\Services\Tracking\CrewTracker;
use App\Support\GeoPoint;
use Livewire\Livewire;

beforeEach(function () {
    $this->actingAs(User::factory()->admin()->create());
});

function crewUnderway(User $driver, string $callSign): BookingAssignment
{
    $dispatch = app(DispatchWorkflow::class);
    $crew = $dispatch->assign(makeConfirmedBooking(), makeAmbulance($callSign), $driver, User::factory()->admin()->create());

    return $dispatch->advance($crew, AssignmentStatus::EnRoute, $driver);
}

it('lists on-duty drivers with their job and last position', function () {
    $busy = User::factory()->driver()->create(['name' => 'Sam Driver', 'on_duty' => true]);
    $crew = crewUnderway($busy, 'AAML-01');
    $busy->forceFill(['last_location' => new GeoPoint(40.01, -74.0), 'last_location_at' => now()->subMinute()])->save();
    User::factory()->driver()->create(['name' => 'Free Driver', 'on_duty' => true]);
    User::factory()->driver()->create(['name' => 'Home Driver', 'on_duty' => false]);

    Livewire::test(FleetMap::class)
        ->assertSee('AAML-01 · Sam Driver')
        ->assertSee($crew->booking->reference)
        ->assertSee('On the way')
        ->assertSee('Updated 1 minute ago')
        ->assertSee('Free Driver')
        ->assertSee('No position yet')
        ->assertDontSee('Home Driver')
        ->call('refreshMap')
        ->assertDispatched('aaml-live-map', fn (string $name, array $params) => count($params['markers']) === 1
            && $params['markers'][0]['lat'] === 40.01);
});

it('shows the live map page to admins', function () {
    $this->get(LiveMap::getUrl())->assertOk()->assertSee('Live fleet');
});

it('shows a booking\'s crews on the way, with their ETA', function () {
    $driver = User::factory()->driver()->create(['name' => 'Sam Driver', 'on_duty' => true]);
    $crew = crewUnderway($driver, 'AAML-02');
    $crew->locations()->create(['location' => new GeoPoint(40.02, -74.0), 'recorded_at' => now()]);
    app(CrewTracker::class)->refreshEta($crew->load('booking'), new GeoPoint(40.02, -74.0));

    Livewire::test(CrewMap::class, ['record' => $crew->booking])
        ->assertSee('AAML-02 · Sam')
        ->assertSee('On the way · at pickup in 3 min')
        ->assertSee('Open in Maps');

    $this->get(BookingResource::getUrl('view', ['record' => $crew->booking_id]))
        ->assertOk()
        ->assertSee('Live tracking');
});
