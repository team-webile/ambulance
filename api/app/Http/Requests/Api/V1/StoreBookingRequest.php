<?php

namespace App\Http\Requests\Api\V1;

use App\Enums\BookingType;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    public function isEvent(): bool
    {
        return $this->input('type') === BookingType::Event->value;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $personal = BookingType::Personal->value;
        $event = BookingType::Event->value;
        $active = fn (string $table) => Rule::exists($table, 'id')->where('is_active', true);

        return [
            'type' => ['required', Rule::enum(BookingType::class)],

            // Patient pickup address, or the event's address.
            'pickup' => ['required', 'array:address,lat,lng'],
            'pickup.address' => ['required', 'string', 'max:255'],
            'pickup.lat' => ['required', 'numeric', 'between:-90,90'],
            'pickup.lng' => ['required', 'numeric', 'between:-180,180'],

            // Patient transport goes to an address or to a hospital from the list.
            'dropoff' => ["exclude_if:type,{$event}", 'required_without:hospital_id', 'prohibits:hospital_id', 'nullable', 'array:address,lat,lng'],
            'dropoff.address' => ["exclude_if:type,{$event}", 'required_with:dropoff', 'string', 'max:255'],
            'dropoff.lat' => ["exclude_if:type,{$event}", 'required_with:dropoff', 'numeric', 'between:-90,90'],
            'dropoff.lng' => ["exclude_if:type,{$event}", 'required_with:dropoff', 'numeric', 'between:-180,180'],
            'hospital_id' => ["exclude_if:type,{$event}", 'nullable', 'integer', $active('hospitals')],

            'starts_at' => ['required', 'date', 'after:now'],
            'ends_at' => ["required_if:type,{$event}", "prohibited_if:type,{$personal}", 'nullable', 'date', 'after:starts_at'],
            'ambulance_count' => ["exclude_if:type,{$personal}", 'required', 'integer', 'between:1,20'],

            'patient_name' => ["exclude_if:type,{$event}", 'nullable', 'string', 'max:255'],
            'patient_phone' => ["exclude_if:type,{$event}", 'nullable', 'string', 'max:32'],
            'notes' => ['nullable', 'string', 'max:2000'],

            'event_category_id' => ["exclude_if:type,{$personal}", 'required', 'integer', $active('event_categories')],
            'event_name' => ["exclude_if:type,{$personal}", 'required', 'string', 'max:255'],
            'expected_attendees' => ["exclude_if:type,{$personal}", 'nullable', 'integer', 'between:1,1000000'],

            'addons' => ['sometimes', 'array', 'max:20'],
            'addons.*.id' => ['required', 'integer', 'distinct', $active('addons')],
            'addons.*.quantity' => ['sometimes', 'integer', 'between:1,10'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'dropoff.required_without' => 'Choose where the patient is going: an address or a hospital.',
            'dropoff.prohibits' => 'Choose either a drop-off address or a hospital, not both.',
            'starts_at.after' => 'The start time must be in the future.',
            'ends_at.required_if' => 'Enter when the event ends.',
            'ends_at.after' => 'The end time must be after the start time.',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if ($this->isEvent() && $this->filled(['starts_at', 'ends_at'])
                && strtotime((string) $this->input('ends_at')) - strtotime((string) $this->input('starts_at')) > 14 * 86400) {
                $validator->errors()->add('ends_at', 'Event cover can be booked for up to 14 days at a time.');
            }
        });
    }
}
