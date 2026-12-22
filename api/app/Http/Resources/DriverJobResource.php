<?php

namespace App\Http\Resources;

use App\Enums\AssignmentStatus;
use App\Enums\BookingStatus;
use App\Enums\BookingType;
use App\Models\BookingAddon;
use App\Models\BookingAssignment;
use App\Models\StatusHistory;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A job as the driver app sees it: one assignment and the booking details the crew needs.
 * Patient and customer contact details are left out once the job is finished.
 *
 * @mixin BookingAssignment
 */
class DriverJobResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $booking = $this->booking;
        $isEvent = $booking->type === BookingType::Event;
        $next = $this->status->next($isEvent);
        $showContacts = ! $this->status->isFinished();
        $waitingForCrew = $this->status === AssignmentStatus::Assigned
            && ! in_array($booking->status, [BookingStatus::Assigned, BookingStatus::InProgress], true);

        return [
            'id' => $this->id,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'next_action' => $next === null ? null : ['status' => $next->value, 'label' => $next->actionLabel()],
            'blocked_reason' => $waitingForCrew ? 'Waiting for dispatch to assign the rest of the crew.' : null,
            'started_at' => $this->started_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'ambulance' => [
                'id' => $this->ambulance->id,
                'call_sign' => $this->ambulance->call_sign,
                'plate_number' => $this->ambulance->plate_number,
                'type' => $this->ambulance->type,
            ],
            'booking' => [
                'id' => $booking->id,
                'reference' => $booking->reference,
                'type' => $booking->type->value,
                'status' => $booking->status->value,
                'starts_at' => $booking->starts_at->toIso8601String(),
                'ends_at' => $booking->ends_at?->toIso8601String(),
                'ambulance_count' => $booking->ambulance_count,
                'pickup' => ['address' => $booking->pickup_address, ...$booking->pickup_location->toArray()],
                'dropoff' => $booking->dropoff_location
                    ? ['address' => $booking->dropoff_address, ...$booking->dropoff_location->toArray()]
                    : null,
                'hospital' => $booking->hospital ? [
                    'name' => $booking->hospital->name,
                    'phone' => $showContacts ? $booking->hospital->phone : null,
                ] : null,
                'customer' => $showContacts ? ['name' => $booking->customer->name, 'phone' => $booking->customer->phone] : null,
                'patient' => $isEvent || ! $showContacts ? null : ['name' => $booking->patient_name, 'phone' => $booking->patient_phone],
                'event' => $isEvent ? [
                    'name' => $booking->event_name,
                    'category' => $booking->eventCategory?->name,
                    'expected_attendees' => $booking->expected_attendees,
                ] : null,
                'notes' => $showContacts ? $booking->notes : null,
                'addons' => $booking->selectedAddons->map(fn (BookingAddon $item) => [
                    'name' => $item->addon->name,
                    'quantity' => $item->quantity,
                ])->all(),
                'cancel_reason' => $booking->status === BookingStatus::Cancelled ? $booking->cancel_reason : null,
            ],
            'crew' => $this->when($booking->relationLoaded('assignments'), fn () => $booking->assignments
                ->where('id', '!=', $this->id)
                ->where('status', '!=', AssignmentStatus::Cancelled)
                ->map(fn (BookingAssignment $other) => [
                    'call_sign' => $other->ambulance->call_sign,
                    'driver_name' => $other->driver->name,
                    'status' => $other->status->value,
                    'status_label' => $other->status->label(),
                ])->values()->all()),
            'history' => $this->whenLoaded('history', fn () => $this->history->map(fn (StatusHistory $entry) => [
                'status' => $entry->to_status,
                'at' => $entry->created_at->toIso8601String(),
                'note' => $entry->note,
            ])->all()),
        ];
    }
}
