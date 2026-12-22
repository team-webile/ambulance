<?php

namespace App\Exceptions;

use App\Enums\BookingStatus;
use Illuminate\Http\JsonResponse;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;

class InvalidBookingTransition extends RuntimeException
{
    public static function between(BookingStatus $from, BookingStatus $to): self
    {
        return new self("A booking that is \"{$from->label()}\" can't be moved to \"{$to->label()}\".");
    }

    public static function because(string $reason): self
    {
        return new self($reason);
    }

    public function render(): JsonResponse
    {
        return response()->json(['message' => $this->getMessage()], Response::HTTP_CONFLICT);
    }
}
