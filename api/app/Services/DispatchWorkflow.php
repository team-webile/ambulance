<?php

namespace App\Services;

use App\Enums\AmbulanceStatus;
use App\Enums\AssignmentStatus;
use App\Enums\BookingStatus;
use App\Enums\BookingType;
use App\Enums\UserRole;
use App\Events\CrewStatusChanged;
use App\Exceptions\InvalidBookingTransition;
use App\Models\Ambulance;
use App\Models\Booking;
use App\Models\BookingAssignment;
use App\Models\User;
use App\Notifications\Driver\JobNotification;
use App\Services\Tracking\CrewTracker;
use Illuminate\Support\Facades\DB;

/**
 * Crews on bookings: the admin assigns and removes them, the driver moves the job forward.
 * The only place that changes an assignment's status. Booking status changes go through BookingWorkflow.
 *
 * Lock order is always booking, then assignment, then ambulance, so two requests can't deadlock.
 */
class DispatchWorkflow
{
    public function __construct(
        private readonly BookingWorkflow $bookings,
        private readonly CrewTracker $tracker,
    ) {}

    public function assign(Booking $booking, Ambulance $ambulance, User $driver, User $admin): BookingAssignment
    {
        return DB::transaction(function () use ($booking, $ambulance, $driver, $admin): BookingAssignment {
            $locked = Booking::query()->lockForUpdate()->findOrFail($booking->id);

            if ($locked->status !== BookingStatus::Confirmed) {
                throw InvalidBookingTransition::because('Crews can be assigned once the booking is paid and until every ambulance has a crew.');
            }

            if ($driver->role !== UserRole::Driver || ! $driver->is_active) {
                throw InvalidBookingTransition::because("{$driver->name} is not an active driver.");
            }

            if ($ambulance->status === AmbulanceStatus::OutOfService) {
                throw InvalidBookingTransition::because("{$ambulance->call_sign} is out of service.");
            }

            $crews = $locked->assignments()->where('status', '!=', AssignmentStatus::Cancelled->value)->get();

            if ($crews->count() >= $locked->ambulance_count) {
                throw InvalidBookingTransition::because('Every requested ambulance already has a crew.');
            }

            if ($crews->contains('ambulance_id', $ambulance->id)) {
                throw InvalidBookingTransition::because("{$ambulance->call_sign} is already on this booking.");
            }

            if ($crews->contains('driver_id', $driver->id)) {
                throw InvalidBookingTransition::because("{$driver->name} is already on this booking.");
            }

            $assignment = new BookingAssignment(['ambulance_id' => $ambulance->id, 'driver_id' => $driver->id]);
            $assignment->booking_id = $locked->id;
            $assignment->assigned_by = $admin->id;
            $assignment->save();

            $assignment->history()->create([
                'to_status' => AssignmentStatus::Assigned->value,
                'actor_id' => $admin->id,
            ]);
            $driver->notify(new JobNotification($locked, JobNotification::NEW, $assignment->id, $ambulance->call_sign));

            if ($crews->count() + 1 === $locked->ambulance_count) {
                $this->bookings->markCrewed($booking, $admin);
            } else {
                $booking->setRawAttributes($locked->getAttributes(), sync: true);
            }

            return $assignment;
        });
    }

    /**
     * Takes a crew off a booking before it has started. The row is deleted: nothing happened on it yet.
     */
    public function unassign(BookingAssignment $assignment, User $admin): void
    {
        DB::transaction(function () use ($assignment, $admin): void {
            $booking = Booking::query()->lockForUpdate()->findOrFail($assignment->booking_id);
            $locked = BookingAssignment::query()->with(['ambulance', 'driver'])->lockForUpdate()->findOrFail($assignment->id);

            if ($locked->status !== AssignmentStatus::Assigned) {
                throw InvalidBookingTransition::because('This crew has already started. Cancel the booking instead.');
            }

            $locked->history()->delete();
            $locked->delete();
            $locked->driver->notify(new JobNotification($booking, JobNotification::REMOVED, null, $locked->ambulance->call_sign));

            if ($booking->status === BookingStatus::Assigned) {
                $this->bookings->markShortOfCrew($booking, $admin, "Crew removed: {$locked->ambulance->call_sign} ({$locked->driver->name})");
            }
        });
    }

    /**
     * The driver moves their job to the next status. Asking for the status it already has does nothing,
     * so a repeated tap or a retried request is harmless.
     */
    public function advance(BookingAssignment $assignment, AssignmentStatus $to, User $driver): BookingAssignment
    {
        return DB::transaction(function () use ($assignment, $to, $driver): BookingAssignment {
            $booking = Booking::query()->lockForUpdate()->findOrFail($assignment->booking_id);
            $locked = BookingAssignment::query()->with('ambulance')->lockForUpdate()->findOrFail($assignment->id);
            $from = $locked->status;

            if ($from === $to) {
                $assignment->setRawAttributes($locked->getAttributes(), sync: true);

                return $assignment;
            }

            if ($from->next($booking->type === BookingType::Event) !== $to) {
                throw InvalidBookingTransition::because("A job that is \"{$from->label()}\" can't be moved to \"{$to->label()}\".");
            }

            if ($to === AssignmentStatus::EnRoute) {
                $this->checkCanStart($booking, $locked, $driver);
                $locked->started_at = now();
                $driver->forceFill(['on_duty' => true])->save();
                $this->setAmbulance($locked->ambulance_id, AmbulanceStatus::OnJob);
            }

            if ($to === AssignmentStatus::Completed) {
                $locked->completed_at = now();
            }

            $locked->status = $to;
            $locked->save();
            $locked->history()->create([
                'from_status' => $from->value,
                'to_status' => $to->value,
                'actor_id' => $driver->id,
            ]);

            $callSign = $locked->ambulance->call_sign;

            if ($to === AssignmentStatus::EnRoute && $booking->status === BookingStatus::Assigned) {
                $this->bookings->markStarted($booking, $driver, "{$callSign} on the way");
            }

            if ($to === AssignmentStatus::Completed) {
                self::releaseAmbulance($locked->ambulance_id);

                $unfinished = $booking->assignments()
                    ->whereIn('status', AssignmentStatus::values(AssignmentStatus::active()))
                    ->exists();

                if (! $unfinished && $booking->status === BookingStatus::InProgress) {
                    $this->bookings->markCompleted($booking, $driver, "{$callSign} finished the job");
                }
            }

            $assignment->setRawAttributes($locked->getAttributes(), sync: true);
            $locked->setRelation('booking', $booking)->load('driver');
            CrewStatusChanged::dispatch($booking->id, $this->tracker->crew($locked));

            return $assignment;
        });
    }

    /**
     * Marks every unfinished crew on the booking cancelled and frees their ambulances.
     * Called by BookingWorkflow::cancel inside its transaction, with the booking already locked.
     */
    public static function cancelCrews(Booking $booking, User $actor): void
    {
        $crews = $booking->assignments()
            ->with(['driver', 'ambulance'])
            ->whereIn('status', AssignmentStatus::values(AssignmentStatus::active()))
            ->lockForUpdate()
            ->get();

        foreach ($crews as $crew) {
            $from = $crew->status;
            $crew->status = AssignmentStatus::Cancelled;
            $crew->save();
            $crew->history()->create([
                'from_status' => $from->value,
                'to_status' => AssignmentStatus::Cancelled->value,
                'actor_id' => $actor->id,
                'note' => 'Booking cancelled',
            ]);

            if ($from->isUnderway()) {
                self::releaseAmbulance($crew->ambulance_id);
            }

            $crew->driver->notify(new JobNotification($booking, JobNotification::CANCELLED, $crew->id, $crew->ambulance->call_sign));
        }
    }

    private function checkCanStart(Booking $booking, BookingAssignment $assignment, User $driver): void
    {
        if (! in_array($booking->status, [BookingStatus::Assigned, BookingStatus::InProgress], true)) {
            throw InvalidBookingTransition::because('This job can start once every ambulance on the booking has a crew. Please contact dispatch.');
        }

        $current = BookingAssignment::query()
            ->where('driver_id', $driver->id)
            ->whereKeyNot($assignment->id)
            ->whereIn('status', AssignmentStatus::values(AssignmentStatus::underway()))
            ->first();

        if ($current !== null) {
            throw InvalidBookingTransition::because('Finish your current job first ('.sprintf('AAML-%06d', $current->booking_id).').');
        }

        $ambulanceBusy = BookingAssignment::query()
            ->where('ambulance_id', $assignment->ambulance_id)
            ->whereKeyNot($assignment->id)
            ->whereIn('status', AssignmentStatus::values(AssignmentStatus::underway()))
            ->exists();

        if ($ambulanceBusy) {
            throw InvalidBookingTransition::because("{$assignment->ambulance->call_sign} is still on another job. Please contact dispatch.");
        }

        if ($assignment->ambulance->status === AmbulanceStatus::OutOfService) {
            throw InvalidBookingTransition::because("{$assignment->ambulance->call_sign} is marked out of service. Please contact dispatch.");
        }
    }

    private function setAmbulance(int $ambulanceId, AmbulanceStatus $status): void
    {
        $ambulance = Ambulance::query()->lockForUpdate()->findOrFail($ambulanceId);
        $ambulance->status = $status;
        $ambulance->save();
    }

    /**
     * Back to Available, unless an admin took it out of service meanwhile or another crew is using it.
     */
    private static function releaseAmbulance(int $ambulanceId): void
    {
        $ambulance = Ambulance::query()->lockForUpdate()->findOrFail($ambulanceId);

        $inUse = $ambulance->assignments()
            ->whereIn('status', AssignmentStatus::values(AssignmentStatus::underway()))
            ->exists();

        if ($ambulance->status === AmbulanceStatus::OnJob && ! $inUse) {
            $ambulance->status = AmbulanceStatus::Available;
            $ambulance->save();
        }
    }
}
