<?php

use App\Enums\AssignmentStatus;
use App\Events\CrewLocationUpdated;
use App\Events\CrewStatusChanged;
use App\Models\AssignmentLocation;
use App\Models\BookingAssignment;
use App\Models\User;
use App\Services\DispatchWorkflow;
use App\Services\Tracking\CrewTracker;
use App\Support\GeoPoint;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Event;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->driver = User::factory()->driver()->create(['name' => 'Sam Driver', 'on_duty' => true]);
    $this->customer = User::factory()->create();
});

/**
 * A personal booking to a drop-off address, with the driver's crew assigned, optionally already on the way.
 */
function crewOnJob(User $driver, User $customer, bool $started = true): BookingAssignment
{
    $dispatch = app(DispatchWorkflow::class);
    $crew = $dispatch->assign(
        makeConfirmedBooking($customer, [
            'dropoff_address' => '2 Hospital Road',
            'dropoff_location' => new GeoPoint(40.05, -74.0),
        ]),
        makeAmbulance('AAML-07'),
        $driver,
        User::factory()->admin()->create(),
    );

    return $started ? $dispatch->advance($crew, AssignmentStatus::EnRoute, $driver) : $crew;
}

/**
 * @return array<string, mixed>
 */
function point(float $lat, float $lng, string $at, array $extra = []): array
{
    return ['lat' => $lat, 'lng' => $lng, 'recorded_at' => $at, ...$extra];
}

it('stores a crew\'s points, updates the driver\'s position and tells the booking channel', function () {
    Event::fake([CrewLocationUpdated::class]);
    $crew = crewOnJob($this->driver, $this->customer);
    Sanctum::actingAs($this->driver);

    $this->postJson('/api/v1/driver/locations', ['points' => [
        point(40.02, -74.0, now()->subSeconds(5)->toIso8601String(), ['heading' => 90, 'speed' => 12.5, 'accuracy' => 5]),
        point(40.01, -74.0, now()->subSeconds(10)->toIso8601String()),
    ]])->assertOk()->assertJson(['stored' => 2]);

    expect($crew->locations()->count())->toBe(2)
        ->and($this->driver->refresh()->last_location->lat)->toBe(40.02);

    Event::assertDispatched(CrewLocationUpdated::class, function (CrewLocationUpdated $event) use ($crew) {
        return $event->bookingId === $crew->booking_id
            && $event->crew['position']['lat'] === 40.02
            && $event->crew['position']['heading'] === 90.0
            && $event->crew['eta']['target'] === 'pickup'
            && $event->broadcastOn()[0]->name === "private-booking.{$crew->booking_id}";
    });
});

it('skips points it already has, so a retried batch is harmless', function () {
    $crew = crewOnJob($this->driver, $this->customer);
    Sanctum::actingAs($this->driver);
    $batch = ['points' => [point(40.02, -74.0, now()->subSeconds(5)->toIso8601String())]];

    $this->postJson('/api/v1/driver/locations', $batch)->assertJson(['stored' => 1]);
    $this->postJson('/api/v1/driver/locations', $batch)->assertJson(['stored' => 0]);

    expect($crew->locations()->count())->toBe(1);
});

it('keeps an on-duty driver\'s position between jobs without storing it against a job', function () {
    $crew = crewOnJob($this->driver, $this->customer, started: false);
    Sanctum::actingAs($this->driver);

    $this->postJson('/api/v1/driver/locations', ['points' => [point(40.5, -74.5, now()->toIso8601String())]])
        ->assertOk()->assertJson(['stored' => 0]);

    expect($crew->locations()->count())->toBe(0)
        ->and($this->driver->refresh()->last_location->lat)->toBe(40.5);
});

it('ignores points from before the job started or with impossible times', function () {
    $crew = crewOnJob($this->driver, $this->customer);
    Sanctum::actingAs($this->driver);

    $this->postJson('/api/v1/driver/locations', ['points' => [
        point(40.01, -74.0, now()->subMinutes(10)->toIso8601String()),
        point(40.02, -74.0, now()->addHour()->toIso8601String()),
        point(40.03, -74.0, now()->subDays(3)->toIso8601String()),
    ]])->assertOk()->assertJson(['stored' => 0]);

    expect($crew->locations()->count())->toBe(0);
});

it('refuses locations from a driver who is off duty, and from other roles', function () {
    $this->driver->forceFill(['on_duty' => false])->save();
    $batch = ['points' => [point(40.0, -74.0, now()->toIso8601String())]];

    Sanctum::actingAs($this->driver);
    $this->postJson('/api/v1/driver/locations', $batch)->assertConflict()->assertJson(['message' => 'Go on duty to share your location.']);

    Sanctum::actingAs($this->customer);
    $this->postJson('/api/v1/driver/locations', $batch)->assertForbidden();
});

it('validates the batch', function () {
    Sanctum::actingAs($this->driver);

    $this->postJson('/api/v1/driver/locations', ['points' => [['lat' => 95, 'lng' => -74, 'recorded_at' => 'soon']]])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['points.0.lat', 'points.0.recorded_at']);
    $this->postJson('/api/v1/driver/locations', ['points' => []])->assertJsonValidationErrors('points');
});

it('shows the customer where a crew on the way is and when it should arrive', function () {
    $crew = crewOnJob($this->driver, $this->customer);
    $crew->locations()->create(['location' => new GeoPoint(40.02, -74.0), 'heading' => 180, 'recorded_at' => now()]);
    app(CrewTracker::class)->refreshEta($crew->load('booking'), new GeoPoint(40.02, -74.0));
    Sanctum::actingAs($this->customer);

    $this->getJson("/api/v1/bookings/{$crew->booking_id}/tracking")
        ->assertOk()
        ->assertJsonPath('data.0.call_sign', 'AAML-07')
        ->assertJsonPath('data.0.driver_name', 'Sam')
        ->assertJsonPath('data.0.status', 'en_route')
        ->assertJsonPath('data.0.position.lat', 40.02)
        ->assertJsonPath('data.0.eta.target', 'pickup')
        ->assertJsonPath('data.0.eta.distance_m', 2224);
});

it('hides a crew\'s position before it sets off and after it finishes', function () {
    $crew = crewOnJob($this->driver, $this->customer, started: false);
    Sanctum::actingAs($this->customer);

    $this->getJson("/api/v1/bookings/{$crew->booking_id}/tracking")
        ->assertOk()
        ->assertJsonPath('data.0.status', 'assigned')
        ->assertJsonPath('data.0.position', null)
        ->assertJsonPath('data.0.eta', null);

    $dispatch = app(DispatchWorkflow::class);
    $crew = $dispatch->advance($crew, AssignmentStatus::EnRoute, $this->driver);
    $crew->locations()->create(['location' => new GeoPoint(40.02, -74.0), 'recorded_at' => now()]);
    foreach ([AssignmentStatus::OnScene, AssignmentStatus::Transporting, AssignmentStatus::Completed] as $status) {
        $crew = $dispatch->advance($crew, $status, $this->driver);
    }

    $this->getJson("/api/v1/bookings/{$crew->booking_id}/tracking")
        ->assertJsonPath('data.0.status', 'completed')
        ->assertJsonPath('data.0.position', null);
});

it('aims the ETA at the drop-off once the patient is on board', function () {
    $crew = crewOnJob($this->driver, $this->customer);
    $dispatch = app(DispatchWorkflow::class);
    $crew = $dispatch->advance($crew, AssignmentStatus::OnScene, $this->driver);
    $crew = $dispatch->advance($crew, AssignmentStatus::Transporting, $this->driver);
    Sanctum::actingAs($this->driver);

    $this->postJson('/api/v1/driver/locations', ['points' => [point(40.0, -74.0, now()->toIso8601String())]])->assertOk();

    Sanctum::actingAs($this->customer);
    $this->getJson("/api/v1/bookings/{$crew->booking_id}/tracking")
        ->assertJsonPath('data.0.eta.target', 'dropoff')
        ->assertJsonPath('data.0.eta.distance_m', 5560);
});

it('keeps tracking to the booking\'s customer and admins', function () {
    $crew = crewOnJob($this->driver, $this->customer);

    Sanctum::actingAs(User::factory()->create());
    $this->getJson("/api/v1/bookings/{$crew->booking_id}/tracking")->assertForbidden();

    Sanctum::actingAs($this->driver);
    $this->getJson("/api/v1/bookings/{$crew->booking_id}/tracking")->assertForbidden();
});

it('lets only the booking\'s customer and admins join its live channel', function () {
    $crew = crewOnJob($this->driver, $this->customer);
    config([
        'broadcasting.default' => 'reverb',
        'broadcasting.connections.reverb.key' => 'test-key',
        'broadcasting.connections.reverb.secret' => 'test-secret',
        'broadcasting.connections.reverb.app_id' => 'test',
    ]);
    // Channels were registered on the test's null broadcaster at boot: register them on Reverb's.
    Broadcast::forgetDrivers();
    require base_path('routes/channels.php');
    $auth = fn () => $this->postJson('/api/v1/broadcasting/auth', [
        'socket_id' => '1234.5678',
        'channel_name' => "private-booking.{$crew->booking_id}",
    ]);

    Sanctum::actingAs($this->customer);
    $auth()->assertOk()->assertJsonStructure(['auth']);

    Sanctum::actingAs(User::factory()->admin()->create());
    $auth()->assertOk();

    Sanctum::actingAs(User::factory()->create());
    $auth()->assertForbidden();

    Sanctum::actingAs($this->driver);
    $auth()->assertForbidden();
});

it('tells the booking channel when a crew changes status', function () {
    Event::fake([CrewStatusChanged::class]);
    $crew = crewOnJob($this->driver, $this->customer);

    Event::assertDispatched(CrewStatusChanged::class, fn (CrewStatusChanged $event) => $event->bookingId === $crew->booking_id
        && $event->crew['status'] === 'en_route');
});

it('deletes GPS history older than the retention period', function () {
    config(['app.location_retention_days' => 30]);
    $crew = crewOnJob($this->driver, $this->customer);
    $crew->locations()->create(['location' => new GeoPoint(40.0, -74.0), 'recorded_at' => now()->subDays(31)]);
    $crew->locations()->create(['location' => new GeoPoint(40.0, -74.0), 'recorded_at' => now()->subDays(5)]);

    $this->artisan('model:prune', ['--model' => [AssignmentLocation::class]])->assertSuccessful();

    expect($crew->locations()->count())->toBe(1);
});
