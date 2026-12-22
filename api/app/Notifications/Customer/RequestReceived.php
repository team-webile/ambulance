<?php

namespace App\Notifications\Customer;

use App\Notifications\AppNotification;

class RequestReceived extends AppNotification
{
    public function kind(): string
    {
        return 'request_received';
    }

    public function title(): string
    {
        return 'We received your request';
    }

    public function body(): string
    {
        return "AAML is reviewing your request for {$this->what()}. We'll send you a price to confirm.";
    }

    protected function sendBy(): array
    {
        return ['mail'];
    }
}
