<?php

namespace App\Notifications\Driver;

use App\Models\Booking;
use App\Notifications\AppNotification;

/**
 * A change to one of the driver's jobs: new, removed or cancelled. Push only.
 */
class JobNotification extends AppNotification
{
    public const NEW = 'new_job';

    public const REMOVED = 'job_removed';

    public const CANCELLED = 'job_cancelled';

    /**
     * @param  self::NEW|self::REMOVED|self::CANCELLED  $change
     */
    public function __construct(Booking $booking, public string $change, public ?int $assignmentId, public string $callSign)
    {
        parent::__construct($booking);
    }

    public function kind(): string
    {
        return $this->change;
    }

    public function title(): string
    {
        return match ($this->change) {
            self::NEW => 'New job',
            self::REMOVED => 'Job taken off your list',
            default => 'Job cancelled',
        };
    }

    public function body(): string
    {
        return match ($this->change) {
            self::NEW => ucfirst($this->what())." with {$this->callSign}.",
            self::REMOVED => 'Dispatch took you off '.$this->what().'.',
            default => ucfirst($this->what())." was cancelled. {$this->callSign} is free.",
        };
    }

    protected function sendBy(): array
    {
        return ['push'];
    }

    /**
     * A removed job no longer exists, so it opens the driver's job list instead.
     */
    public function target(): array
    {
        return $this->change === self::REMOVED || $this->assignmentId === null ? [] : ['assignment_id' => $this->assignmentId];
    }
}
