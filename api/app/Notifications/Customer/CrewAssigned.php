<?php

namespace App\Notifications\Customer;

use App\Notifications\AppNotification;

class CrewAssigned extends AppNotification
{
    public function kind(): string
    {
        return 'crew_assigned';
    }

    public function title(): string
    {
        return 'Your crew is assigned';
    }

    public function body(): string
    {
        return ($this->booking->ambulance_count > 1 ? "{$this->booking->ambulance_count} ambulances are" : 'An ambulance is')." booked for {$this->what()}.";
    }

    protected function sendBy(): array
    {
        return ['push'];
    }
}
