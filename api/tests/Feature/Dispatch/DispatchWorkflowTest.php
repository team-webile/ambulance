<?php

use App\Enums\AmbulanceStatus;
use App\Enums\AssignmentStatus;
use App\Enums\BookingStatus;
use App\Enums\BookingType;
use App\Exceptions\InvalidBookingTransition;
use App\Models\BookingAssignment;
use App\Models\User;
use App\Services\BookingWorkflow;
use App\Services\DispatchWorkflow;

beforeEach(function () {
    $this->dispatch = app(DispatchWorkflow::class);
    $this->admin = User::factory()->admin()->create();
    $this->driver = User::factory()->driver()->create(['name' => 'Sam Driver']);
});

/**
 * Moves a crew through each status in turn.
 *
 * @param  list<AssignmentStatus>  $steps
 */
function runJob(BookingAssignment $crew, User $driver, array $steps): void
{
    foreach ($steps as $step) {
        app(DispatchWorkflow::class)->advance($crew, $step, $driver);
    }
}

it('marks the booking crewed once every requested ambulance has a crew', function () {
    $booking = makeConfirmedBooking(attributes: ['ambulance_count' => 2]);

    $this->dispatch->assign($booking, makeAmbulance('AAML-01'), $this->driver, $this->admin);
    expect($booking->refresh()->status)->toBe(BookingStatus::Confirmed);

    $crew = $this->dispatch->assign($booking, makeAmbulance('AAML-02'), User::factory()->driver()->create(), $this->admin);

    expect($booking->refresh()->status)->toBe(BookingStatus::Assigned)
        ->and($crew->status)->toBe(AssignmentStatus::Assigned)
        ->and($crew->assigned_by)->toBe($this->admin->id)
        ->and($crew->history()->first()->to_status)->toBe('assigned')
        ->and($booking->history()->get()->last()->note)->toBe('All crews assigned');
});

it('refuses crews before payment, beyond the requested count, or twice', function (Closure $setup, string $message) {
    [$booking, $ambulance, $driver] = $setup($this);

    expect(fn () => $this->dispatch->assign($booking, $ambulance, $driver, $this->admin))
        ->toThrow(InvalidBookingTransition::class, $message);
})->with([
    'not paid' => [fn ($test) => [makeQuotedBooking(User::factory()->create()), makeAmbulance(), $test->driver], 'once the booking is paid'],
    'already crewed' => [function ($test) {
        $booking = makeConfirmedBooking();
        app(DispatchWorkflow::class)->assign($booking, makeAmbulance('AAML-09'), User::factory()->driver()->create(), $test->admin);

        return [$booking, makeAmbulance(), $test->driver];
    }, 'once the booking is paid'],
    'same ambulance' => [function ($test) {
        $booking = makeConfirmedBooking(attributes: ['ambulance_count' => 2]);
        $ambulance = makeAmbulance();
        app(DispatchWorkflow::class)->assign($booking, $ambulance, User::factory()->driver()->create(), $test->admin);

        return [$booking, $ambulance, $test->driver];
    }, 'AAML-01 is already on this booking'],
    'same driver' => [function ($test) {
        $booking = makeConfirmedBooking(attributes: ['ambulance_count' => 2]);
        app(DispatchWorkflow::class)->assign($booking, makeAmbulance('AAML-09'), $test->driver, $test->admin);

        return [$booking, makeAmbulance(), $test->driver];
    }, 'Sam Driver is already on this booking'],
    'out of service' => [function ($test) {
        $ambulance = makeAmbulance();
        $ambulance->update(['status' => AmbulanceStatus::OutOfService]);

        return [makeConfirmedBooking(), $ambulance, $test->driver];
    }, 'out of service'],
    'not a driver' => [fn ($test) => [makeConfirmedBooking(), makeAmbulance(), User::factory()->create(['name' => 'Cal Customer'])], 'Cal Customer is not an active driver'],
    'disabled driver' => [fn ($test) => [makeConfirmedBooking(), makeAmbulance(), User::factory()->driver()->inactive()->create(['name' => 'Off Driver'])], 'Off Driver is not an active driver'],
]);

it('takes a crew off before the job starts and reopens the booking for crews', function () {
    $booking = makeConfirmedBooking();
    $crew = $this->dispatch->assign($booking, makeAmbulance(), $this->driver, $this->admin);

    $this->dispatch->unassign($crew, $this->admin);

    expect($booking->refresh()->status)->toBe(BookingStatus::Confirmed)
        ->and(BookingAssignment::query()->count())->toBe(0)
        ->and($booking->history()->get()->last()->note)->toBe('Crew removed: AAML-01 (Sam Driver)');
});

it('runs a patient transport from start to finish', function () {
    $booking = makeConfirmedBooking();
    $ambulance = makeAmbulance();
    $crew = $this->dispatch->assign($booking, $ambulance, $this->driver, $this->admin);

    $this->dispatch->advance($crew, AssignmentStatus::EnRoute, $this->driver);

    expect($booking->refresh()->status)->toBe(BookingStatus::InProgress)
        ->and($ambulance->refresh()->status)->toBe(AmbulanceStatus::OnJob)
        ->and($this->driver->refresh()->on_duty)->toBeTrue()
        ->and($crew->started_at)->not->toBeNull();

    expect(fn () => $this->dispatch->unassign($crew, $this->admin))->toThrow(InvalidBookingTransition::class, 'already started');

    runJob($crew, $this->driver, [AssignmentStatus::OnScene, AssignmentStatus::Transporting, AssignmentStatus::Completed]);

    expect($crew->status)->toBe(AssignmentStatus::Completed)
        ->and($crew->completed_at)->not->toBeNull()
        ->and($booking->refresh()->status)->toBe(BookingStatus::Completed)
        ->and($ambulance->refresh()->status)->toBe(AmbulanceStatus::Available)
        ->and($crew->history()->pluck('to_status')->all())->toBe(['assigned', 'en_route', 'on_scene', 'transporting', 'completed']);
});

it('skips transport for event cover', function () {
    $booking = makeConfirmedBooking(attributes: ['type' => BookingType::Event, 'ends_at' => now()->addDay()->addHours(4), 'event_name' => 'Fair']);
    $crew = $this->dispatch->assign($booking, makeAmbulance(), $this->driver, $this->admin);
    runJob($crew, $this->driver, [AssignmentStatus::EnRoute, AssignmentStatus::OnScene]);

    expect(fn () => $this->dispatch->advance($crew, AssignmentStatus::Transporting, $this->driver))->toThrow(InvalidBookingTransition::class);

    $this->dispatch->advance($crew, AssignmentStatus::Completed, $this->driver);
    expect($booking->refresh()->status)->toBe(BookingStatus::Completed);
});

it('completes the booking only when the last crew finishes', function () {
    $booking = makeConfirmedBooking(attributes: ['ambulance_count' => 2]);
    $other = User::factory()->driver()->create();
    $first = $this->dispatch->assign($booking, makeAmbulance('AAML-01'), $this->driver, $this->admin);
    $second = $this->dispatch->assign($booking, makeAmbulance('AAML-02'), $other, $this->admin);
    $all = [AssignmentStatus::EnRoute, AssignmentStatus::OnScene, AssignmentStatus::Transporting, AssignmentStatus::Completed];

    runJob($first, $this->driver, $all);
    expect($booking->refresh()->status)->toBe(BookingStatus::InProgress);

    runJob($second, $other, $all);
    expect($booking->refresh()->status)->toBe(BookingStatus::Completed);
});

it('ignores a repeated status and refuses a skipped one', function () {
    $crew = $this->dispatch->assign(makeConfirmedBooking(), makeAmbulance(), $this->driver, $this->admin);
    $this->dispatch->advance($crew, AssignmentStatus::EnRoute, $this->driver);
    $this->dispatch->advance($crew, AssignmentStatus::EnRoute, $this->driver);

    expect($crew->history()->count())->toBe(2)
        ->and(fn () => $this->dispatch->advance($crew, AssignmentStatus::Completed, $this->driver))
        ->toThrow(InvalidBookingTransition::class, "can't be moved to \"Completed\"");
});

it('waits for the full crew before a job can start', function () {
    $booking = makeConfirmedBooking(attributes: ['ambulance_count' => 2]);
    $crew = $this->dispatch->assign($booking, makeAmbulance(), $this->driver, $this->admin);

    expect(fn () => $this->dispatch->advance($crew, AssignmentStatus::EnRoute, $this->driver))
        ->toThrow(InvalidBookingTransition::class, 'every ambulance on the booking has a crew');
});

it('lets a driver or an ambulance run one job at a time', function () {
    $ambulance = makeAmbulance();
    $first = $this->dispatch->assign(makeConfirmedBooking(), $ambulance, $this->driver, $this->admin);
    $second = $this->dispatch->assign(makeConfirmedBooking(), makeAmbulance('AAML-02'), $this->driver, $this->admin);
    $otherDriver = User::factory()->driver()->create();
    $sameAmbulance = $this->dispatch->assign(makeConfirmedBooking(), $ambulance, $otherDriver, $this->admin);

    $this->dispatch->advance($first, AssignmentStatus::EnRoute, $this->driver);

    expect(fn () => $this->dispatch->advance($second, AssignmentStatus::EnRoute, $this->driver))
        ->toThrow(InvalidBookingTransition::class, 'Finish your current job first')
        ->and(fn () => $this->dispatch->advance($sameAmbulance, AssignmentStatus::EnRoute, $otherDriver))
        ->toThrow(InvalidBookingTransition::class, 'AAML-01 is still on another job');
});

it('cancels the crews and frees the ambulance when a booking is cancelled', function () {
    $booking = makeConfirmedBooking();
    $ambulance = makeAmbulance();
    $crew = $this->dispatch->assign($booking, $ambulance, $this->driver, $this->admin);
    $this->dispatch->advance($crew, AssignmentStatus::EnRoute, $this->driver);

    app(BookingWorkflow::class)->cancel($booking, $this->admin, 'Patient went by car');

    expect($crew->refresh()->status)->toBe(AssignmentStatus::Cancelled)
        ->and($ambulance->refresh()->status)->toBe(AmbulanceStatus::Available)
        ->and($crew->history()->get()->last()->note)->toBe('Booking cancelled');
});

it('keeps an ambulance out of service after its job ends', function () {
    $ambulance = makeAmbulance();
    $crew = $this->dispatch->assign(makeConfirmedBooking(), $ambulance, $this->driver, $this->admin);
    $this->dispatch->advance($crew, AssignmentStatus::EnRoute, $this->driver);
    $ambulance->update(['status' => AmbulanceStatus::OutOfService]);

    runJob($crew, $this->driver, [AssignmentStatus::OnScene, AssignmentStatus::Transporting, AssignmentStatus::Completed]);

    expect($ambulance->refresh()->status)->toBe(AmbulanceStatus::OutOfService);
});
