<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * A crew on the job sent a new position. Sent to the booking's channel, which the customer and admins can join.
 */
class CrewLocationUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets;

    /**
     * @param  array<string, mixed>  $crew  CrewTracker::crew()
     */
    public function __construct(public int $bookingId, public array $crew) {}

    /**
     * @return list<PrivateChannel>
     */
    public function broadcastOn(): array
    {
        return [new PrivateChannel("booking.{$this->bookingId}")];
    }

    public function broadcastAs(): string
    {
        return 'crew.location';
    }

    /**
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return ['crew' => $this->crew];
    }
}
