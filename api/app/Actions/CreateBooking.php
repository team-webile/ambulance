<?php

namespace App\Actions;

use App\Enums\BookingType;
use App\Models\Booking;
use App\Models\Hospital;
use App\Models\User;
use App\Services\BookingWorkflow;
use App\Services\Maps\MapsService;
use App\Support\GeoPoint;
use Illuminate\Support\Facades\DB;

/**
 * Turns a validated booking request into a booking in "requested" status.
 */
class CreateBooking
{
    public function __construct(
        private readonly MapsService $maps,
        private readonly BookingWorkflow $workflow,
    ) {}

    /**
     * @param  array<string, mixed>  $data  output of StoreBookingRequest
     */
    public function handle(User $customer, array $data): Booking
    {
        $type = BookingType::from($data['type']);
        $pickup = $this->point($data['pickup']);

        $booking = new Booking([
            'type' => $type,
            'pickup_address' => $data['pickup']['address'],
            'pickup_location' => $pickup,
            'starts_at' => $data['starts_at'],
            'notes' => $data['notes'] ?? null,
        ]);
        $booking->customer()->associate($customer);

        if ($type === BookingType::Personal) {
            $booking->ambulance_count = 1;
            $booking->patient_name = $data['patient_name'] ?? null;
            $booking->patient_phone = $data['patient_phone'] ?? null;
            $this->setDestination($booking, $data);
        } else {
            $booking->fill([
                'ends_at' => $data['ends_at'],
                'ambulance_count' => $data['ambulance_count'],
                'event_category_id' => $data['event_category_id'],
                'event_name' => $data['event_name'],
                'expected_attendees' => $data['expected_attendees'] ?? null,
            ]);
        }

        if ($booking->dropoff_location) {
            $route = $this->maps->route($pickup, $booking->dropoff_location);
            $booking->distance_m = $route?->distanceMeters;
            $booking->duration_s = $route?->durationSeconds;
        }

        return DB::transaction(function () use ($booking, $customer, $data): Booking {
            $booking->save();

            $addons = [];

            foreach ($data['addons'] ?? [] as $addon) {
                $addons[(int) $addon['id']] = ['quantity' => (int) ($addon['quantity'] ?? 1)];
            }

            $booking->addons()->attach($addons);

            $this->workflow->recordCreated($booking, $customer);

            return $booking;
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function setDestination(Booking $booking, array $data): void
    {
        if (! empty($data['hospital_id'])) {
            $hospital = Hospital::query()->findOrFail($data['hospital_id']);
            $booking->hospital_id = $hospital->id;
            $booking->dropoff_address = $hospital->name.', '.$hospital->address;
            $booking->dropoff_location = $hospital->location;

            return;
        }

        $booking->dropoff_address = $data['dropoff']['address'];
        $booking->dropoff_location = $this->point($data['dropoff']);
    }

    /**
     * @param  array{lat: float|int|string, lng: float|int|string}  $data
     */
    private function point(array $data): GeoPoint
    {
        return new GeoPoint((float) $data['lat'], (float) $data['lng']);
    }
}
