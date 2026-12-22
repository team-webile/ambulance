<?php

namespace App\Http\Resources;

use App\Enums\AssignmentStatus;
use App\Enums\BookingStatus;
use App\Enums\BookingType;
use App\Models\Booking;
use App\Models\BookingAddon;
use App\Models\BookingAssignment;
use App\Models\StatusHistory;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * @mixin Booking
 */
class BookingResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $isEvent = $this->type === BookingType::Event;

        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'type' => $this->type->value,
            'status' => $this->status->value,
            'status_label' => $this->status === BookingStatus::Quoted && $this->quoteHasExpired() ? 'Quote expired' : $this->status->label(),
            'pickup' => ['address' => $this->pickup_address, ...$this->pickup_location->toArray()],
            'dropoff' => $this->dropoff_location
                ? ['address' => $this->dropoff_address, ...$this->dropoff_location->toArray()]
                : null,
            'hospital' => $this->whenLoaded('hospital', fn () => $this->hospital ? ['id' => $this->hospital->id, 'name' => $this->hospital->name] : null),
            'starts_at' => $this->starts_at->toIso8601String(),
            'ends_at' => $this->ends_at?->toIso8601String(),
            'ambulance_count' => $this->ambulance_count,
            'patient' => $isEvent ? null : ['name' => $this->patient_name, 'phone' => $this->patient_phone],
            'event' => $isEvent ? [
                'name' => $this->event_name,
                'expected_attendees' => $this->expected_attendees,
                'category' => $this->whenLoaded('eventCategory', fn () => $this->eventCategory ? ['id' => $this->eventCategory->id, 'name' => $this->eventCategory->name] : null),
            ] : null,
            'notes' => $this->notes,
            'addons' => $this->whenLoaded('selectedAddons', fn () => $this->selectedAddons->map(fn (BookingAddon $item) => [
                'id' => $item->addon_id,
                'name' => $item->addon->name,
                'quantity' => $item->quantity,
            ])->all()),
            'distance_m' => $this->distance_m,
            'duration_s' => $this->duration_s,
            'quote' => $this->quote_amount_cents === null ? null : [
                'amount_cents' => $this->quote_amount_cents,
                'currency' => 'usd',
                'note' => $this->quote_note,
                'quoted_at' => $this->quoted_at?->toIso8601String(),
                'expires_at' => $this->quote_expires_at?->toIso8601String(),
                'expired' => $this->status === BookingStatus::Quoted && $this->quoteHasExpired(),
            ],
            'decline_reason' => $this->decline_reason,
            'cancel_reason' => $this->cancel_reason,
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'can_cancel' => $this->status->customerCanCancel(),
            'can_pay' => $this->status === BookingStatus::Quoted && ! $this->quoteHasExpired(),
            'payment' => $this->whenLoaded('settledPayment', fn () => $this->settledPayment ? [
                'status' => $this->settledPayment->status->value,
                'amount_cents' => $this->settledPayment->amount_cents,
                'paid_at' => $this->settledPayment->paid_at?->toIso8601String(),
                'refunded_at' => $this->settledPayment->refunded_at?->toIso8601String(),
            ] : null),
            // The crews on their way, with the driver's first name only.
            'crew' => $this->whenLoaded('assignments', fn () => $this->assignments
                ->where('status', '!=', AssignmentStatus::Cancelled)
                ->map(fn (BookingAssignment $crew) => [
                    'call_sign' => $crew->ambulance->call_sign,
                    'driver_name' => Str::before($crew->driver->name, ' '),
                    'status' => $crew->status->value,
                    'status_label' => $crew->status->label(),
                ])->values()->all()),
            'history' => $this->whenLoaded('history', fn () => $this->history->map(fn (StatusHistory $entry) => [
                'status' => $entry->to_status,
                'at' => $entry->created_at->toIso8601String(),
            ])->all()),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
