<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\BookingAssignment;
use App\Models\User;

/**
 * Drivers see and update only their own jobs. Admins manage crews in the admin panel.
 */
class BookingAssignmentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->role === UserRole::Driver;
    }

    public function view(User $user, BookingAssignment $assignment): bool
    {
        return $user->role === UserRole::Driver && $assignment->driver_id === $user->id;
    }

    /**
     * Whether the driver may try to move the job on. DispatchWorkflow decides whether the status allows it.
     */
    public function update(User $user, BookingAssignment $assignment): bool
    {
        return $this->view($user, $assignment);
    }
}
