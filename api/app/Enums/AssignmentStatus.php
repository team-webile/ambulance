<?php

namespace App\Enums;

/**
 * One crew's progress on a booking (docs/PLAN.md §5). Only App\Services\DispatchWorkflow changes it.
 */
enum AssignmentStatus: string
{
    use HasValues;

    case Assigned = 'assigned';
    case EnRoute = 'en_route';
    case OnScene = 'on_scene';
    case Transporting = 'transporting';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    /**
     * The one status a crew can move to next. Event cover has no patient transport, so it skips Transporting.
     */
    public function next(bool $isEvent): ?self
    {
        return match ($this) {
            self::Assigned => self::EnRoute,
            self::EnRoute => self::OnScene,
            self::OnScene => $isEvent ? self::Completed : self::Transporting,
            self::Transporting => self::Completed,
            self::Completed, self::Cancelled => null,
        };
    }

    public function isFinished(): bool
    {
        return in_array($this, [self::Completed, self::Cancelled], true);
    }

    /**
     * The crew has started and not yet finished.
     */
    public function isUnderway(): bool
    {
        return in_array($this, self::underway(), true);
    }

    public function label(): string
    {
        return match ($this) {
            self::Assigned => 'Assigned',
            self::EnRoute => 'On the way',
            self::OnScene => 'On scene',
            self::Transporting => 'Transporting',
            self::Completed => 'Completed',
            self::Cancelled => 'Cancelled',
        };
    }

    /**
     * What the driver taps to move to this status.
     */
    public function actionLabel(): string
    {
        return match ($this) {
            self::EnRoute => 'Start driving',
            self::OnScene => 'Arrived on scene',
            self::Transporting => 'Patient on board',
            self::Completed => 'Complete job',
            self::Assigned, self::Cancelled => $this->label(),
        };
    }

    /**
     * @return list<self>
     */
    public static function underway(): array
    {
        return [self::EnRoute, self::OnScene, self::Transporting];
    }

    /**
     * @return list<self>
     */
    public static function active(): array
    {
        return [self::Assigned, ...self::underway()];
    }
}
