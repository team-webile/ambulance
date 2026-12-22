<?php

namespace App\Notifications\Admin;

use App\Filament\Resources\Bookings\BookingResource;
use App\Models\Booking;
use App\Models\User;
use App\Support\Money;
use Filament\Actions\Action;
use Filament\Notifications\Notification as PanelNotification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * An alert in the admin panel's notification list (the bell), and for new requests an email too.
 */
class AdminAlert extends Notification implements ShouldQueue
{
    use Queueable;

    public const NEW_REQUEST = 'new_request';

    public const PAID = 'paid';

    public const CANCELLED = 'cancelled';

    /**
     * @param  self::NEW_REQUEST|self::PAID|self::CANCELLED  $event
     */
    public function __construct(public Booking $booking, public string $event)
    {
        $this->afterCommit();
    }

    /**
     * @return list<string>
     */
    public function via(User $admin): array
    {
        return $this->event === self::NEW_REQUEST ? ['database', 'mail'] : ['database'];
    }

    public function title(): string
    {
        return match ($this->event) {
            self::NEW_REQUEST => "New request {$this->booking->reference}",
            self::PAID => "{$this->booking->reference} paid",
            default => "{$this->booking->reference} cancelled by the customer",
        };
    }

    public function body(): string
    {
        $when = $this->booking->starts_at->timezone((string) config('app.admin_timezone'))->format('D j M, g:i A');

        return match ($this->event) {
            self::NEW_REQUEST => "{$this->booking->type->label()} on {$when}. Waiting for a quote.",
            self::PAID => Money::usd($this->booking->quote_amount_cents)." received. Assign a crew for {$when}.",
            default => "The booking for {$when} was cancelled".($this->booking->cancel_reason ? ": {$this->booking->cancel_reason}" : '.'),
        };
    }

    private function url(): string
    {
        return BookingResource::getUrl('view', ['record' => $this->booking->id], panel: 'admin');
    }

    /**
     * @return array<string, mixed>
     */
    public function toDatabase(User $admin): array
    {
        return PanelNotification::make()
            ->title($this->title())
            ->body($this->body())
            ->icon(match ($this->event) {
                self::NEW_REQUEST => 'heroicon-o-inbox-arrow-down',
                self::PAID => 'heroicon-o-banknotes',
                default => 'heroicon-o-x-circle',
            })
            ->color($this->event === self::CANCELLED ? 'danger' : ($this->event === self::PAID ? 'success' : 'info'))
            ->actions([Action::make('view')->label('Open booking')->url($this->url())->markAsRead()])
            ->getDatabaseMessage();
    }

    public function toMail(User $admin): MailMessage
    {
        return (new MailMessage)
            ->subject($this->title())
            ->line($this->body())
            ->action('Open booking', $this->url());
    }
}
