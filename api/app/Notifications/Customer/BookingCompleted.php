<?php

namespace App\Notifications\Customer;

use App\Notifications\AppNotification;

class BookingCompleted extends AppNotification
{
    public function kind(): string
    {
        return 'booking_completed';
    }

    public function title(): string
    {
        return 'Booking complete';
    }

    public function body(): string
    {
        return "Your booking for {$this->what()} is complete. Thank you for choosing AAML.";
    }

    protected function sendBy(): array
    {
        return ['mail'];
    }
}
