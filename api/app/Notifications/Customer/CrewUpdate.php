<?php

namespace App\Notifications\Customer;

use App\Enums\AssignmentStatus;
use App\Models\Booking;
use App\Notifications\AppNotification;

/**
 * A crew set off or arrived. Push only: the customer is waiting for it, and the app shows the live map.
 */
class CrewUpdate extends AppNotification
{
    public function __construct(Booking $booking, public string $callSign, public AssignmentStatus $status)
    {
        parent::__construct($booking);
    }

    public function kind(): string
    {
        return $this->status === AssignmentStatus::OnScene ? 'crew_on_scene' : 'crew_on_the_way';
    }

    public function title(): string
    {
        return $this->status === AssignmentStatus::OnScene ? 'Your ambulance has arrived' : 'Your ambulance is on the way';
    }

    public function body(): string
    {
        return $this->status === AssignmentStatus::OnScene
            ? "Ambulance {$this->callSign} is at the pickup."
            : "Ambulance {$this->callSign} has set off. Follow it live in the app.";
    }

    protected function sendBy(): array
    {
        return ['push'];
    }
}
