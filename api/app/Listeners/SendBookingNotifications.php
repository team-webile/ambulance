<?php

namespace App\Listeners;

use App\Enums\AssignmentStatus;
use App\Enums\BookingStatus;
use App\Enums\UserRole;
use App\Events\BookingStatusChanged;
use App\Events\CrewStatusChanged;
use App\Models\Booking;
use App\Models\User;
use App\Notifications\Admin\AdminAlert;
use App\Notifications\Customer\BookingCancelled;
use App\Notifications\Customer\BookingCompleted;
use App\Notifications\Customer\BookingDeclined;
use App\Notifications\Customer\CrewAssigned;
use App\Notifications\Customer\CrewUpdate;
use App\Notifications\Customer\PaymentReceived;
use App\Notifications\Customer\QuoteReady;
use App\Notifications\Customer\RequestReceived;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Notification;

/**
 * Who hears about what: docs/PLAN.md section 10. Drivers' job notifications are sent by DispatchWorkflow.
 */
class SendBookingNotifications
{
    public function handleStatusChange(BookingStatusChanged $event): void
    {
        $booking = $event->booking;
        $customer = User::query()->find($booking->customer_id);

        $forCustomer = match ($event->to) {
            BookingStatus::Requested => new RequestReceived($booking),
            BookingStatus::Quoted => new QuoteReady($booking),
            BookingStatus::Declined => new BookingDeclined($booking),
            // Back to confirmed after a crew was removed is not news to the customer.
            BookingStatus::Confirmed => $event->from === BookingStatus::Quoted ? new PaymentReceived($booking) : null,
            BookingStatus::Assigned => new CrewAssigned($booking),
            BookingStatus::Completed => new BookingCompleted($booking),
            BookingStatus::Cancelled => new BookingCancelled($booking),
            BookingStatus::InProgress => null, // the crew's own "on the way" push covers it
        };

        if ($customer !== null && $forCustomer !== null) {
            $customer->notify($forCustomer);
        }

        $forAdmins = match (true) {
            $event->to === BookingStatus::Requested => AdminAlert::NEW_REQUEST,
            $event->to === BookingStatus::Confirmed && $event->from === BookingStatus::Quoted => AdminAlert::PAID,
            $event->to === BookingStatus::Cancelled && $event->actorId === $booking->customer_id => AdminAlert::CANCELLED,
            default => null,
        };

        if ($forAdmins !== null) {
            Notification::send($this->admins(), new AdminAlert($booking, $forAdmins));
        }
    }

    public function handleCrewStatus(CrewStatusChanged $event): void
    {
        $status = AssignmentStatus::from($event->crew['status']);

        if (! in_array($status, [AssignmentStatus::EnRoute, AssignmentStatus::OnScene], true)) {
            return;
        }

        $booking = Booking::query()->with('customer')->find($event->bookingId);

        $booking?->customer?->notify(new CrewUpdate($booking, (string) $event->crew['call_sign'], $status));
    }

    /**
     * @return Collection<int, User>
     */
    private function admins()
    {
        return User::query()->where('role', UserRole::Admin->value)->where('is_active', true)->get();
    }
}
