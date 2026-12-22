<?php

namespace App\Notifications;

use App\Enums\BookingType;
use App\Models\Booking;
use App\Models\User;
use App\Notifications\Channels\ExpoPushChannel;
use App\Services\Push\PushMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * A notification to a customer or driver: stored for the app's in-app list, and sent by push and/or
 * email as docs/PLAN.md section 10 says. Queued, and only sent once the change that caused it is committed.
 */
abstract class AppNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Booking $booking)
    {
        $this->afterCommit();
    }

    /** Short name the apps use, for example "quote_ready". */
    abstract public function kind(): string;

    abstract public function title(): string;

    abstract public function body(): string;

    /**
     * Push, email or both, on top of the in-app list.
     *
     * @return list<'push'|'mail'>
     */
    abstract protected function sendBy(): array;

    /**
     * @return list<string|class-string>
     */
    public function via(User $user): array
    {
        $channels = ['database'];

        foreach ($this->sendBy() as $channel) {
            $channels[] = $channel === 'push' ? ExpoPushChannel::class : 'mail';
        }

        return $channels;
    }

    /**
     * What the app needs to open the right screen when the notification is tapped.
     *
     * @return array<string, int|string>
     */
    public function target(): array
    {
        return ['booking_id' => $this->booking->id];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(User $user): array
    {
        return ['kind' => $this->kind(), 'title' => $this->title(), 'body' => $this->body(), ...$this->target()];
    }

    public function toPush(User $user): PushMessage
    {
        return new PushMessage($this->title(), $this->body(), ['kind' => $this->kind(), ...$this->target()]);
    }

    public function toMail(User $user): MailMessage
    {
        return $this->mail($user)
            ->action('View booking', rtrim((string) config('app.frontend_url'), '/')."/bookings/{$this->booking->id}");
    }

    /**
     * The email without its button. Override to add more than the title and body.
     */
    protected function mail(User $user): MailMessage
    {
        return (new MailMessage)
            ->subject("{$this->title()} ({$this->booking->reference})")
            ->greeting('Hello '.strtok($user->name, ' ').',')
            ->line($this->body());
    }

    /** "patient transport on Tue 22 Dec at 4:00 PM", in the business's time zone. */
    protected function what(): string
    {
        $when = $this->booking->starts_at->timezone((string) config('app.admin_timezone'))->format('D j M \a\t g:i A');

        return ($this->booking->type === BookingType::Event ? ($this->booking->event_name ?: 'event cover') : 'patient transport')." on {$when}";
    }
}
