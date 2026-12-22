<?php

namespace App\Filament\Support;

use App\Enums\AmbulanceStatus;
use App\Enums\AssignmentStatus;
use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Models\Booking;

/**
 * How booking values look in the admin panel. Kept here so the enums stay free of UI code.
 */
final class BookingDisplay
{
    public static function statusColor(BookingStatus $status): string
    {
        return match ($status) {
            BookingStatus::Requested => 'warning',
            BookingStatus::Quoted => 'info',
            BookingStatus::Confirmed, BookingStatus::Assigned, BookingStatus::InProgress => 'primary',
            BookingStatus::Completed => 'success',
            BookingStatus::Declined, BookingStatus::Cancelled => 'gray',
        };
    }

    public static function assignmentColor(AssignmentStatus $status): string
    {
        return match ($status) {
            AssignmentStatus::Assigned => 'gray',
            AssignmentStatus::EnRoute, AssignmentStatus::OnScene, AssignmentStatus::Transporting => 'primary',
            AssignmentStatus::Completed => 'success',
            AssignmentStatus::Cancelled => 'danger',
        };
    }

    public static function ambulanceStatus(AmbulanceStatus $status): string
    {
        return match ($status) {
            AmbulanceStatus::Available => 'Available',
            AmbulanceStatus::OnJob => 'On a job',
            AmbulanceStatus::OutOfService => 'Out of service',
        };
    }

    public static function distance(?int $meters): ?string
    {
        return $meters === null ? null : number_format($meters / 1609.344, 1).' mi';
    }

    public static function duration(?int $seconds): ?string
    {
        if ($seconds === null) {
            return null;
        }

        $minutes = (int) round($seconds / 60);

        return $minutes < 60 ? "{$minutes} min" : intdiv($minutes, 60).' h '.($minutes % 60).' min';
    }

    /**
     * "Paid", "Refunded", "Waiting for payment" or "Not paid".
     */
    public static function paymentState(Booking $booking): string
    {
        return match ($booking->settledPayment?->status) {
            PaymentStatus::Paid => 'Paid',
            PaymentStatus::Refunded => 'Refunded',
            default => $booking->status === BookingStatus::Quoted ? 'Waiting for payment' : 'Not paid',
        };
    }
}
