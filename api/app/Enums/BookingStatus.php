<?php

namespace App\Enums;

/**
 * Booking lifecycle (docs/PLAN.md §5). Only App\Services\BookingWorkflow moves a booking between statuses.
 */
enum BookingStatus: string
{
    use HasValues;

    case Requested = 'requested';
    case Declined = 'declined';
    case Quoted = 'quoted';
    case Confirmed = 'confirmed';
    case Assigned = 'assigned';
    case InProgress = 'in_progress';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    /**
     * @return list<self>
     */
    public function allowedNext(): array
    {
        return match ($this) {
            self::Requested => [self::Quoted, self::Declined, self::Cancelled],
            // A quote can be revised before the customer pays.
            self::Quoted => [self::Quoted, self::Confirmed, self::Declined, self::Cancelled],
            self::Confirmed => [self::Assigned, self::Cancelled],
            // Back to Confirmed when an admin takes a crew off before the job starts.
            self::Assigned => [self::InProgress, self::Confirmed, self::Cancelled],
            self::InProgress => [self::Completed, self::Cancelled],
            self::Declined, self::Completed, self::Cancelled => [],
        };
    }

    public function canMoveTo(self $next): bool
    {
        return in_array($next, $this->allowedNext(), true);
    }

    public function isFinished(): bool
    {
        return $this->allowedNext() === [];
    }

    /**
     * Customers may cancel on their own only before paying. After that, AAML staff cancel and refund.
     */
    public function customerCanCancel(): bool
    {
        return in_array($this, [self::Requested, self::Quoted], true);
    }

    public function label(): string
    {
        return match ($this) {
            self::Requested => 'Awaiting quote',
            self::Declined => 'Declined',
            self::Quoted => 'Quote ready',
            self::Confirmed => 'Confirmed',
            self::Assigned => 'Crew assigned',
            self::InProgress => 'In progress',
            self::Completed => 'Completed',
            self::Cancelled => 'Cancelled',
        };
    }

    /**
     * @return list<self>
     */
    public static function active(): array
    {
        return array_values(array_filter(self::cases(), fn (self $status) => ! $status->isFinished()));
    }

    /**
     * @return list<self>
     */
    public static function finished(): array
    {
        return array_values(array_filter(self::cases(), fn (self $status) => $status->isFinished()));
    }
}
