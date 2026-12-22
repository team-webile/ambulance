<?php

namespace App\Notifications\Customer;

use App\Models\User;
use App\Notifications\AppNotification;
use App\Support\Money;
use Illuminate\Notifications\Messages\MailMessage;

class PaymentReceived extends AppNotification
{
    public function kind(): string
    {
        return 'payment_received';
    }

    public function title(): string
    {
        return 'Payment received';
    }

    public function body(): string
    {
        return "Thank you. Your booking for {$this->what()} is confirmed. AAML is assigning a crew.";
    }

    protected function sendBy(): array
    {
        return ['push', 'mail'];
    }

    /**
     * The receipt.
     */
    protected function mail(User $user): MailMessage
    {
        $payment = $this->booking->settledPayment()->first();
        $mail = parent::mail($user)
            ->subject("Receipt for booking {$this->booking->reference}")
            ->line('Amount paid: '.Money::usd($payment->amount_cents ?? $this->booking->quote_amount_cents))
            ->line("Booking: {$this->booking->reference}");

        if ($payment?->paid_at) {
            $mail->line('Paid on: '.$payment->paid_at->timezone((string) config('app.admin_timezone'))->format('j M Y, g:i A'));
        }

        return $payment?->receipt_url ? $mail->line("Card receipt: {$payment->receipt_url}") : $mail;
    }
}
