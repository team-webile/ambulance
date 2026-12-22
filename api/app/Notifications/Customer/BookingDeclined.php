<?php

namespace App\Notifications\Customer;

use App\Notifications\AppNotification;

class BookingDeclined extends AppNotification
{
    public function kind(): string
    {
        return 'booking_declined';
    }

    public function title(): string
    {
        return 'AAML can’t take this booking';
    }

    public function body(): string
    {
        return "Sorry, we can't take your request for {$this->what()}".($this->booking->decline_reason ? ": {$this->booking->decline_reason}." : '.').' You have not been charged.';
    }

    protected function sendBy(): array
    {
        return ['push', 'mail'];
    }
}
