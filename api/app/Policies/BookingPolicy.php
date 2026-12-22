<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\User;

class BookingPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, [UserRole::Customer, UserRole::Admin], true);
    }

    public function view(User $user, Booking $booking): bool
    {
        return $user->role === UserRole::Admin || $booking->customer_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Customer;
    }

    /**
     * Whether the user may try to cancel. BookingWorkflow decides whether the booking's status allows it.
     */
    public function cancel(User $user, Booking $booking): bool
    {
        return $this->view($user, $booking);
    }

    /**
     * Quote, decline and every other staff-only step.
     */
    public function manage(User $user, Booking $booking): bool
    {
        return $user->role === UserRole::Admin;
    }
}
