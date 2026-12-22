<?php

use App\Enums\BookingStatus;
use App\Filament\Pages\Settings;
use App\Filament\Resources\Payments\Pages\ListPayments;
use App\Filament\Widgets\BookingStats;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\User;
use App\Services\BookingWorkflow;
use App\Services\Payments\PaymentWorkflow;
use App\Support\AppSettings;
use Laravel\Sanctum\Sanctum;
use Livewire\Livewire;

beforeEach(function () {
    $this->gateway = fakePayments();
    $this->customer = User::factory()->create(['name' => 'Jane Customer']);
});

it('saves settings from the admin panel and serves them to the apps', function () {
    $this->actingAs(User::factory()->admin()->create());

    Livewire::test(Settings::class)
        ->fillForm([
            'company_name' => 'AAML Group',
            'contact_email' => 'help@aaml.test',
            'contact_phone' => '+1 555 0100',
            'quote_expiry_hours' => 24,
            'terms_text' => "First paragraph.\n\nSecond paragraph.",
            'privacy_text' => '',
        ])
        ->call('save')
        ->assertHasNoFormErrors()
        ->assertNotified('Settings saved');

    expect(AppSettings::quoteExpiryHours())->toBe(24);

    $this->getJson('/api/v1/app-info')
        ->assertOk()
        ->assertExactJson([
            'company_name' => 'AAML Group',
            'contact_email' => 'help@aaml.test',
            'contact_phone' => '+1 555 0100',
            'terms' => "First paragraph.\n\nSecond paragraph.",
            'privacy' => null,
        ]);
});

it('rejects a negative quote expiry', function () {
    $this->actingAs(User::factory()->admin()->create());

    Livewire::test(Settings::class)
        ->fillForm(['company_name' => 'AAML', 'quote_expiry_hours' => -1])
        ->call('save')
        ->assertHasFormErrors(['quote_expiry_hours']);
});

it('keeps the settings page for admins', function () {
    $this->actingAs(User::factory()->driver()->create());

    $this->get(Settings::getUrl())->assertForbidden();
});

it('gives each quote an expiry time from the settings', function () {
    AppSettings::save(['quote_expiry_hours' => 6]);
    $this->freezeTime();

    $booking = makeQuotedBooking($this->customer);

    expect($booking->quote_expires_at->toDateTimeString())->toBe(now()->addHours(6)->toDateTimeString());
});

it('does not expire quotes when the setting is 0', function () {
    AppSettings::save(['quote_expiry_hours' => 0]);

    expect(makeQuotedBooking($this->customer)->quote_expires_at)->toBeNull();
});

it('refuses payment for an expired quote', function () {
    $booking = makeQuotedBooking($this->customer);
    Sanctum::actingAs($this->customer);

    $this->travelTo($booking->quote_expires_at->addMinute());

    $this->getJson("/api/v1/bookings/{$booking->id}")
        ->assertOk()
        ->assertJsonPath('can_pay', false)
        ->assertJsonPath('status_label', 'Quote expired')
        ->assertJsonPath('quote.expired', true);

    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])
        ->assertStatus(409)
        ->assertJsonPath('message', 'This quote has expired. Please contact AAML for a new quote.');

    expect(Payment::query()->count())->toBe(0);
});

it('lets the customer pay again after a new quote', function () {
    $admin = User::factory()->admin()->create();
    $booking = makeQuotedBooking($this->customer);
    $this->travelTo($booking->quote_expires_at->addHour());

    app(BookingWorkflow::class)->quote($booking, $admin, 20000);
    Sanctum::actingAs($this->customer);

    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])->assertOk();
});

it('lists payments read-only with a link to Stripe', function () {
    $this->actingAs(User::factory()->admin()->create());
    $booking = makeQuotedBooking($this->customer, 18500);
    $session = app(PaymentWorkflow::class)->startCheckout($booking, $this->customer, 'web');
    app(PaymentWorkflow::class)->completeCheckout($session->id, 'pi_123');
    $other = makeQuotedBooking(User::factory()->create());
    app(PaymentWorkflow::class)->startCheckout($other, $other->customer, 'web');

    Livewire::test(ListPayments::class)
        ->assertOk()
        ->assertCanSeeTableRecords(Payment::all())
        ->assertSee($booking->reference)
        ->assertSee('Jane Customer')
        ->assertSee('$185.00')
        ->assertSee('https://dashboard.stripe.com/test/payments/pi_123', escape: false);
});

it('counts what needs attention on the dashboard', function () {
    $this->actingAs(User::factory()->admin()->create());
    makeBooking($this->customer);
    makeBooking($this->customer);
    $quoted = makeQuotedBooking($this->customer);
    $quoted->quote_expires_at = now()->subHour();
    $quoted->save();
    makeConfirmedBooking($this->customer, ['starts_at' => now()->addMinutes(5)]);

    Livewire::test(BookingStats::class)
        ->assertOk()
        ->assertSeeInOrder(['Needs a quote', '2', 'Awaiting payment', '1', '1 expired: send a new quote', 'Needs a crew', '1', 'Jobs today', '1']);

    expect(Booking::query()->where('status', BookingStatus::Requested)->count())->toBe(2);
});
