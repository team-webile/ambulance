<?php

use App\Enums\BookingStatus;

it('allows only the planned status changes', function (BookingStatus $from, BookingStatus $to, bool $allowed) {
    expect($from->canMoveTo($to))->toBe($allowed);
})->with([
    [BookingStatus::Requested, BookingStatus::Quoted, true],
    [BookingStatus::Requested, BookingStatus::Confirmed, false],
    [BookingStatus::Quoted, BookingStatus::Quoted, true],
    [BookingStatus::Quoted, BookingStatus::Confirmed, true],
    [BookingStatus::Confirmed, BookingStatus::Quoted, false],
    [BookingStatus::Assigned, BookingStatus::InProgress, true],
    [BookingStatus::Completed, BookingStatus::Cancelled, false],
    [BookingStatus::Declined, BookingStatus::Quoted, false],
]);

it('lets customers cancel only before paying', function () {
    $allowed = array_values(array_filter(BookingStatus::cases(), fn (BookingStatus $s) => $s->customerCanCancel()));

    expect($allowed)->toBe([BookingStatus::Requested, BookingStatus::Quoted]);
});

it('splits statuses into active and finished', function () {
    expect(BookingStatus::finished())->toBe([BookingStatus::Declined, BookingStatus::Completed, BookingStatus::Cancelled])
        ->and(count(BookingStatus::active()) + count(BookingStatus::finished()))->toBe(count(BookingStatus::cases()));
});
