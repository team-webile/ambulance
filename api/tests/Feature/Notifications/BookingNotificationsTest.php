<?php

use App\Enums\AssignmentStatus;
use App\Models\User;
use App\Notifications\Admin\AdminAlert;
use App\Notifications\Channels\ExpoPushChannel;
use App\Notifications\Customer\BookingCancelled;
use App\Notifications\Customer\BookingCompleted;
use App\Notifications\Customer\BookingDeclined;
use App\Notifications\Customer\CrewAssigned;
use App\Notifications\Customer\CrewUpdate;
use App\Notifications\Customer\PaymentReceived;
use App\Notifications\Customer\QuoteReady;
use App\Notifications\Customer\RequestReceived;
use App\Notifications\Driver\JobNotification;
use App\Services\BookingWorkflow;
use App\Services\DispatchWorkflow;
use Illuminate\Support\Facades\Notification;

beforeEach(function () {
    Notification::fake();
    $this->customer = User::factory()->create(['name' => 'Jane Customer']);
    $this->admin = User::factory()->admin()->create();
    $this->driver = User::factory()->driver()->create();
    $this->workflow = app(BookingWorkflow::class);
});

it('tells the customer and every active admin about a new request', function () {
    $disabled = User::factory()->admin()->create(['is_active' => false]);
    $booking = makeBooking($this->customer);
    $this->workflow->recordCreated($booking, $this->customer);

    Notification::assertSentTo($this->customer, RequestReceived::class, fn ($n, $channels) => $channels === ['database', 'mail']);
    Notification::assertSentTo($this->admin, AdminAlert::class, fn (AdminAlert $n, $channels) => $n->event === AdminAlert::NEW_REQUEST
        && $channels === ['database', 'mail']);
    Notification::assertNotSentTo($disabled, AdminAlert::class);
});

it('sends quotes and declines by push and email', function () {
    $quoted = makeBooking($this->customer);
    $this->workflow->quote($quoted, $this->admin, 18500, 'Includes stair carry');
    $declined = makeBooking($this->customer);
    $this->workflow->decline($declined, $this->admin, 'No crews free that day');

    Notification::assertSentTo($this->customer, QuoteReady::class, fn (QuoteReady $n, $channels) => $channels === ['database', ExpoPushChannel::class, 'mail']
        && str_starts_with($n->body(), '$185.00 for patient transport on'));
    Notification::assertSentTo($this->customer, BookingDeclined::class, fn (BookingDeclined $n) => str_contains($n->body(), ': No crews free that day'));
});

it('sends a receipt when the payment arrives, and tells the admins', function () {
    $booking = makeConfirmedBooking($this->customer);

    Notification::assertSentTo($this->customer, PaymentReceived::class, function (PaymentReceived $n, $channels) use ($booking) {
        $mail = $n->toMail($this->customer);

        return $channels === ['database', ExpoPushChannel::class, 'mail']
            && $mail->subject === "Receipt for booking {$booking->reference}"
            && in_array('Amount paid: $185.00', $mail->introLines, true);
    });
    Notification::assertSentTo($this->admin, AdminAlert::class, fn (AdminAlert $n, $channels) => $n->event === AdminAlert::PAID
        && $channels === ['database']);
});

it('tells the driver about a new job and the customer once every ambulance has a crew', function () {
    $booking = makeConfirmedBooking($this->customer, ['ambulance_count' => 2]);
    $dispatch = app(DispatchWorkflow::class);
    $first = $dispatch->assign($booking, makeAmbulance('AAML-01'), $this->driver, $this->admin);

    Notification::assertSentTo($this->driver, JobNotification::class, fn (JobNotification $n, $channels) => $n->change === JobNotification::NEW
        && $n->target() === ['assignment_id' => $first->id]
        && $channels === ['database', ExpoPushChannel::class]);
    Notification::assertNotSentTo($this->customer, CrewAssigned::class);

    $dispatch->assign($booking, makeAmbulance('AAML-02'), User::factory()->driver()->create(), $this->admin);

    Notification::assertSentTo($this->customer, CrewAssigned::class, fn (CrewAssigned $n) => str_starts_with($n->body(), '2 ambulances are booked'));
});

it('lets a driver know when they are taken off a job', function () {
    $booking = makeConfirmedBooking($this->customer);
    $dispatch = app(DispatchWorkflow::class);
    $crew = $dispatch->assign($booking, makeAmbulance('AAML-01'), $this->driver, $this->admin);

    $dispatch->unassign($crew, $this->admin);

    Notification::assertSentTo($this->driver, JobNotification::class, fn (JobNotification $n) => $n->change === JobNotification::REMOVED && $n->target() === []);
    // Back to "confirmed" after a crew is removed is not a second payment.
    Notification::assertSentToTimes($this->customer, PaymentReceived::class, 1);
});

it('pushes to the customer as the crew sets off and arrives, and emails when it is done', function () {
    $booking = makeConfirmedBooking($this->customer);
    $dispatch = app(DispatchWorkflow::class);
    $crew = $dispatch->assign($booking, makeAmbulance('AAML-04'), $this->driver, $this->admin);

    foreach ([AssignmentStatus::EnRoute, AssignmentStatus::OnScene, AssignmentStatus::Transporting, AssignmentStatus::Completed] as $status) {
        $crew = $dispatch->advance($crew, $status, $this->driver);
    }

    Notification::assertSentTo($this->customer, CrewUpdate::class, fn (CrewUpdate $n, $channels) => $n->kind() === 'crew_on_the_way'
        && $n->body() === 'Ambulance AAML-04 has set off. Follow it live in the app.'
        && $channels === ['database', ExpoPushChannel::class]);
    Notification::assertSentTo($this->customer, CrewUpdate::class, fn (CrewUpdate $n) => $n->kind() === 'crew_on_scene');
    Notification::assertSentToTimes($this->customer, CrewUpdate::class, 2);
    Notification::assertSentTo($this->customer, BookingCompleted::class, fn ($n, $channels) => $channels === ['database', 'mail']);
});

it('tells everyone when a customer cancels, and leaves admins out when an admin cancels', function () {
    $booking = makeConfirmedBooking($this->customer);
    app(DispatchWorkflow::class)->assign($booking, makeAmbulance('AAML-01'), $this->driver, $this->admin);

    $this->workflow->cancel($booking, $this->admin, 'Weather');

    Notification::assertSentTo($this->customer, BookingCancelled::class, fn (BookingCancelled $n) => str_ends_with($n->body(), 'has been cancelled: Weather.'));
    Notification::assertSentTo($this->driver, JobNotification::class, fn (JobNotification $n) => $n->change === JobNotification::CANCELLED);
    Notification::assertNotSentTo($this->admin, AdminAlert::class, fn (AdminAlert $n) => $n->event === AdminAlert::CANCELLED);

    $mine = makeBooking($this->customer);
    $this->workflow->cancel($mine, $this->customer);

    Notification::assertSentTo($this->admin, AdminAlert::class, fn (AdminAlert $n) => $n->event === AdminAlert::CANCELLED && $n->booking->is($mine));
});
