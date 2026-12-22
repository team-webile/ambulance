<?php

namespace App\Notifications\Customer;

use App\Models\User;
use App\Notifications\AppNotification;
use App\Support\Money;
use Illuminate\Notifications\Messages\MailMessage;

class QuoteReady extends AppNotification
{
    public function kind(): string
    {
        return 'quote_ready';
    }

    public function title(): string
    {
        return 'Your quote is ready';
    }

    public function body(): string
    {
        return Money::usd($this->booking->quote_amount_cents)." for {$this->what()}. Pay in the app to confirm your booking.";
    }

    protected function sendBy(): array
    {
        return ['push', 'mail'];
    }

    protected function mail(User $user): MailMessage
    {
        $mail = parent::mail($user);

        return $this->booking->quote_note ? $mail->line('Note from AAML: '.$this->booking->quote_note) : $mail;
    }
}
