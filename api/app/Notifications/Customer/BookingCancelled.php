<?php

namespace App\Notifications\Customer;

use App\Notifications\AppNotification;

class BookingCancelled extends AppNotification
{
    public function kind(): string
    {
        return 'booking_cancelled';
    }

    public function title(): string
    {
        return 'Booking cancelled';
    }

    public function body(): string
    {
        return "Your booking for {$this->what()} has been cancelled".($this->booking->cancel_reason ? ": {$this->booking->cancel_reason}." : '.').($this->paid() ? ' AAML will be in touch about your payment.' : '');
    }

    protected function sendBy(): array
    {
        return ['push', 'mail'];
    }

    private function paid(): bool
    {
        return $this->booking->settledPayment()->where('status', 'paid')->exists();
    }
}
