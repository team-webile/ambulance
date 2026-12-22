<?php

use App\Enums\BookingStatus;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

it('shows and updates the profile', function () {
    Sanctum::actingAs($user = User::factory()->create());

    $this->getJson('/api/v1/me')->assertOk()->assertJsonPath('id', $user->id);

    $this->patchJson('/api/v1/me', ['name' => 'New Name', 'phone' => '+15550000000', 'email' => 'NEW@example.com'])
        ->assertOk()
        ->assertJsonPath('name', 'New Name')
        ->assertJsonPath('email', 'new@example.com');
});

it('does not let a user take another account\'s email or change their role', function () {
    User::factory()->create(['email' => 'taken@example.com']);
    Sanctum::actingAs($user = User::factory()->create());

    $this->patchJson('/api/v1/me', ['email' => 'taken@example.com'])->assertJsonValidationErrors('email');
    $this->patchJson('/api/v1/me', ['role' => 'admin'])->assertOk();

    expect($user->fresh()->role->value)->toBe('customer');
});

it('changes the password, keeping this device and signing out others', function () {
    $user = User::factory()->create();
    $current = $user->createToken('phone')->plainTextToken;
    $user->createToken('tablet');

    $this->withToken($current)->putJson('/api/v1/me/password', [
        'current_password' => 'wrong',
        'password' => 'newpass123',
        'password_confirmation' => 'newpass123',
    ])->assertJsonValidationErrors('current_password');

    $this->withToken($current)->putJson('/api/v1/me/password', [
        'current_password' => 'password',
        'password' => 'newpass123',
        'password_confirmation' => 'newpass123',
    ])->assertNoContent();

    expect($user->tokens()->pluck('name')->all())->toBe(['phone']);
});

it('deletes a customer account and removes personal details', function () {
    $user = User::factory()->create(['email' => 'jane@example.com']);
    $token = $user->createToken('phone')->plainTextToken;
    $booking = makeBooking($user);

    $this->withToken($token)->deleteJson('/api/v1/me')->assertNoContent();

    $deleted = User::withTrashed()->find($user->id);
    expect($deleted->trashed())->toBeTrue()
        ->and($deleted->email)->not->toBe('jane@example.com')
        ->and($deleted->phone)->toBeNull()
        ->and($deleted->tokens()->count())->toBe(0)
        ->and($booking->fresh())->not->toBeNull();

    // The email can be used to sign up again.
    $this->postJson('/api/v1/auth/register', [
        'name' => 'Jane', 'email' => 'jane@example.com', 'phone' => '+15550000000',
        'password' => 'secret123', 'password_confirmation' => 'secret123', 'device_name' => 'd',
    ])->assertCreated();
});

it('blocks account deletion while a paid booking is open', function () {
    $user = User::factory()->create();
    $booking = makeBooking($user);
    $booking->status = BookingStatus::Confirmed;
    $booking->save();
    Sanctum::actingAs($user);

    $this->deleteJson('/api/v1/me')->assertConflict();
    expect($user->fresh()->trashed())->toBeFalse();
});

it('does not let drivers delete their own account', function () {
    Sanctum::actingAs(User::factory()->driver()->create());

    $this->deleteJson('/api/v1/me')->assertForbidden();
});

it('cuts off a disabled user who still has a token', function () {
    $user = User::factory()->create();
    $token = $user->createToken('phone')->plainTextToken;
    $user->forceFill(['is_active' => false])->save();

    $this->withToken($token)->getJson('/api/v1/me')->assertForbidden();
    expect($user->tokens()->count())->toBe(0);
});
