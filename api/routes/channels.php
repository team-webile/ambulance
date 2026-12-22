<?php

use App\Enums\UserRole;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

/*
| Private channels. The apps authorise with their API token at /api/v1/broadcasting/auth.
*/

// Live crew positions and status changes for one booking: its customer and admins.
Broadcast::channel('booking.{booking}', function (User $user, Booking $booking): bool {
    return $user->is_active && ($user->role === UserRole::Admin || $booking->customer_id === $user->id);
});
