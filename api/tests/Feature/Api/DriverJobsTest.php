<?php

use App\Enums\AssignmentStatus;
use App\Models\BookingAssignment;
use App\Models\User;
use App\Services\DispatchWorkflow;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->driver = User::factory()->driver()->create(['name' => 'Sam Driver']);
    $this->admin = User::factory()->admin()->create();
    $this->customer = User::factory()->create(['name' => 'Jane Customer', 'phone' => '+15550001111']);
    Sanctum::actingAs($this->driver);
});

function assignJob(User $driver, ?User $customer = null, array $attributes = [], string $callSign = 'AAML-01'): BookingAssignment
{
    return app(DispatchWorkflow::class)->assign(
        makeConfirmedBooking($customer, ['patient_name' => 'John Patient', 'patient_phone' => '+15552223333', 'notes' => 'Ring twice', ...$attributes]),
        makeAmbulance($callSign),
        $driver,
        User::factory()->admin()->create(),
    );
}

it('lists only the driver\'s own open jobs, soonest first', function () {
    $later = assignJob($this->driver, attributes: ['starts_at' => now()->addDays(3)], callSign: 'AAML-01');
    $sooner = assignJob($this->driver, attributes: ['starts_at' => now()->addDay()], callSign: 'AAML-02');
    assignJob(User::factory()->driver()->create(), callSign: 'AAML-03');

    $this->getJson('/api/v1/driver/jobs')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.id', $sooner->id)
        ->assertJsonPath('data.1.id', $later->id)
        ->assertJsonPath('data.0.next_action', ['status' => 'en_route', 'label' => 'Start driving'])
        ->assertJsonPath('data.0.blocked_reason', null);
});

it('shows a job with what the crew needs', function () {
    $job = assignJob($this->driver, $this->customer);

    $this->getJson("/api/v1/driver/jobs/{$job->id}")
        ->assertOk()
        ->assertJsonPath('ambulance.call_sign', 'AAML-01')
        ->assertJsonPath('booking.reference', $job->booking->reference)
        ->assertJsonPath('booking.patient', ['name' => 'John Patient', 'phone' => '+15552223333'])
        ->assertJsonPath('booking.customer', ['name' => 'Jane Customer', 'phone' => '+15550001111'])
        ->assertJsonPath('booking.notes', 'Ring twice')
        ->assertJsonPath('crew', [])
        ->assertJsonPath('history.0.status', 'assigned');
});

it('keeps other drivers\' jobs and customers out', function () {
    $job = assignJob(User::factory()->driver()->create());

    $this->getJson("/api/v1/driver/jobs/{$job->id}")->assertForbidden();
    $this->postJson("/api/v1/driver/jobs/{$job->id}/status", ['status' => 'en_route'])->assertForbidden();

    Sanctum::actingAs($this->customer);
    $this->getJson('/api/v1/driver/jobs')->assertForbidden();
    $this->postJson('/api/v1/driver/duty', ['on_duty' => true])->assertForbidden();
});

it('moves a job forward one step at a time', function () {
    $job = assignJob($this->driver);

    $this->postJson("/api/v1/driver/jobs/{$job->id}/status", ['status' => 'en_route'])
        ->assertOk()
        ->assertJsonPath('status', 'en_route')
        ->assertJsonPath('next_action.status', 'on_scene')
        ->assertJsonPath('booking.status', 'in_progress');

    $this->postJson("/api/v1/driver/jobs/{$job->id}/status", ['status' => 'completed'])
        ->assertConflict()
        ->assertJsonPath('message', 'A job that is "On the way" can\'t be moved to "Completed".');

    $this->postJson("/api/v1/driver/jobs/{$job->id}/status", ['status' => 'teleported'])->assertUnprocessable();
});

it('hides contact details once a job is finished', function () {
    $job = assignJob($this->driver, $this->customer);
    foreach (['en_route', 'on_scene', 'transporting', 'completed'] as $status) {
        $this->postJson("/api/v1/driver/jobs/{$job->id}/status", ['status' => $status])->assertOk();
    }

    $this->getJson('/api/v1/driver/jobs?scope=past')
        ->assertOk()
        ->assertJsonPath('data.0.id', $job->id)
        ->assertJsonPath('data.0.next_action', null)
        ->assertJsonPath('data.0.booking.patient', null)
        ->assertJsonPath('data.0.booking.customer', null)
        ->assertJsonPath('data.0.booking.notes', null)
        ->assertJsonPath('meta.total', 1);

    $this->getJson('/api/v1/driver/jobs')->assertJsonCount(0, 'data');
});

it('says when a job is waiting for the rest of the crew', function () {
    $job = assignJob($this->driver, attributes: ['ambulance_count' => 2]);

    $this->getJson("/api/v1/driver/jobs/{$job->id}")
        ->assertJsonPath('blocked_reason', 'Waiting for dispatch to assign the rest of the crew.');
});

it('lists the other crews on the same booking', function () {
    $job = assignJob($this->driver, attributes: ['ambulance_count' => 2]);
    app(DispatchWorkflow::class)->assign($job->booking, makeAmbulance('AAML-02'), User::factory()->driver()->create(['name' => 'Alex Medic']), $this->admin);

    $this->getJson("/api/v1/driver/jobs/{$job->id}")
        ->assertJsonPath('crew', [['call_sign' => 'AAML-02', 'driver_name' => 'Alex Medic', 'status' => 'assigned', 'status_label' => 'Assigned']])
        ->assertJsonPath('blocked_reason', null);
});

it('goes on and off duty, but not off duty in the middle of a job', function () {
    $this->postJson('/api/v1/driver/duty', ['on_duty' => true])->assertOk()->assertJsonPath('on_duty', true);
    $this->postJson('/api/v1/driver/duty', ['on_duty' => false])->assertOk()->assertJsonPath('on_duty', false);

    $job = assignJob($this->driver);
    app(DispatchWorkflow::class)->advance($job, AssignmentStatus::EnRoute, $this->driver);

    $this->postJson('/api/v1/driver/duty', ['on_duty' => false])
        ->assertConflict()
        ->assertJsonPath('message', 'Complete your current job before going off duty.');
});

it('shows the customer which crews are on the way', function () {
    $job = assignJob($this->driver, $this->customer);
    app(DispatchWorkflow::class)->advance($job, AssignmentStatus::EnRoute, $this->driver);

    Sanctum::actingAs($this->customer);
    $this->getJson("/api/v1/bookings/{$job->booking_id}")
        ->assertOk()
        ->assertJsonPath('status', 'in_progress')
        ->assertJsonPath('crew', [['call_sign' => 'AAML-01', 'driver_name' => 'Sam', 'status' => 'en_route', 'status_label' => 'On the way']]);
});

it('keeps each app to its own kind of account', function () {
    $this->postJson('/api/v1/auth/login', ['email' => $this->driver->email, 'password' => 'password', 'device_name' => 'Phone', 'role' => 'customer'])
        ->assertUnprocessable()
        ->assertJsonPath('errors.email.0', 'This is a crew account. Please use the AAML Crew app.');

    $this->postJson('/api/v1/auth/login', ['email' => $this->customer->email, 'password' => 'password', 'device_name' => 'Phone', 'role' => 'driver'])
        ->assertUnprocessable()
        ->assertJsonPath('errors.email.0', 'This app is for AAML crews. Customers book in the AAML app.');

    $this->postJson('/api/v1/auth/login', ['email' => $this->driver->email, 'password' => 'password', 'device_name' => 'Phone', 'role' => 'driver'])
        ->assertOk()
        ->assertJsonPath('user.on_duty', false);
});
