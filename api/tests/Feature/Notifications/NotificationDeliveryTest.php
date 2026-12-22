<?php

use App\Models\Booking;
use App\Models\DeviceToken;
use App\Models\User;
use App\Notifications\Admin\AdminAlert;
use App\Notifications\Customer\QuoteReady;
use App\Services\BookingWorkflow;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->customer = User::factory()->create(['name' => 'Jane Customer']);
    $this->admin = User::factory()->admin()->create();
});

function quoteFor(User $customer, User $admin): Booking
{
    $booking = makeBooking($customer);
    app(BookingWorkflow::class)->quote($booking, $admin, 18500);

    return $booking;
}

it('pushes to each of the customer\'s phones through Expo and forgets uninstalled ones', function () {
    DeviceToken::query()->create(['user_id' => $this->customer->id, 'expo_push_token' => 'ExponentPushToken[live]', 'platform' => 'ios']);
    DeviceToken::query()->create(['user_id' => $this->customer->id, 'expo_push_token' => 'ExponentPushToken[gone]', 'platform' => 'android']);
    Http::fake(['exp.host/*' => Http::response(['data' => [
        ['status' => 'ok', 'id' => 'a'],
        ['status' => 'error', 'message' => 'not registered', 'details' => ['error' => 'DeviceNotRegistered']],
    ]])]);

    $booking = quoteFor($this->customer, $this->admin);

    Http::assertSent(function (Request $request) use ($booking) {
        $messages = $request->data();

        return $request->url() === 'https://exp.host/--/api/v2/push/send'
            && count($messages) === 2
            && $messages[0]['to'] === 'ExponentPushToken[live]'
            && $messages[0]['title'] === 'Your quote is ready'
            && $messages[0]['data'] == (object) ['kind' => 'quote_ready', 'booking_id' => $booking->id];
    });
    expect(DeviceToken::query()->pluck('expo_push_token')->all())->toBe(['ExponentPushToken[live]']);
});

it('sends no push when the customer has no phone signed in', function () {
    Http::fake();

    quoteFor($this->customer, $this->admin);

    Http::assertNothingSent();
    expect($this->customer->notifications()->count())->toBe(1);
});

it('emails the quote', function () {
    Http::fake();
    Mail::fake();
    $booking = quoteFor($this->customer, $this->admin);

    $mail = (new QuoteReady($booking))->toMail($this->customer);

    expect($mail->subject)->toBe("Your quote is ready ({$booking->reference})")
        ->and($mail->greeting)->toBe('Hello Jane,')
        ->and($mail->actionUrl)->toBe("http://localhost:8081/bookings/{$booking->id}");
});

it('lists the user\'s own notifications with the unread count, and marks them read', function () {
    Http::fake();
    $first = quoteFor($this->customer, $this->admin);
    $second = quoteFor($this->customer, $this->admin);
    quoteFor(User::factory()->create(), $this->admin);
    Sanctum::actingAs($this->customer);

    $list = $this->getJson('/api/v1/notifications')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('meta.unread_count', 2)
        ->assertJsonPath('data.0.kind', 'quote_ready')
        ->assertJsonPath('data.0.title', 'Your quote is ready')
        ->assertJsonPath('data.0.read_at', null);
    expect([$list->json('data.0.booking_id'), $list->json('data.1.booking_id')])->toEqualCanonicalizing([$first->id, $second->id]);

    $this->postJson('/api/v1/notifications/read', ['ids' => [$list->json('data.0.id')]])->assertNoContent();
    $this->getJson('/api/v1/notifications')->assertJsonPath('meta.unread_count', 1);

    $this->postJson('/api/v1/notifications/read')->assertNoContent();
    $this->getJson('/api/v1/notifications')->assertJsonPath('meta.unread_count', 0);
});

it('puts admin alerts in the panel\'s notification list', function () {
    Http::fake();
    $booking = makeBooking($this->customer);
    app(BookingWorkflow::class)->recordCreated($booking, $this->customer);

    $alert = $this->admin->notifications()->sole();

    expect($alert->type)->toBe(AdminAlert::class)
        ->and($alert->data['format'])->toBe('filament')
        ->and($alert->data['title'])->toBe("New request {$booking->reference}")
        ->and($alert->data['actions'][0]['url'])->toEndWith("/admin/bookings/{$booking->id}");
});
