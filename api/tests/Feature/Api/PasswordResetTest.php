<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;

it('gives the same answer whether or not the account exists', function () {
    Notification::fake();
    $user = User::factory()->create(['email' => 'jane@example.com']);

    $known = $this->postJson('/api/v1/auth/forgot-password', ['email' => 'jane@example.com'])->assertOk()->json();
    $unknown = $this->postJson('/api/v1/auth/forgot-password', ['email' => 'nobody@example.com'])->assertOk()->json();

    expect($known)->toBe($unknown);
    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
        $url = $notification->toMail($user)->actionUrl;

        return str_starts_with($url, config('app.frontend_url').'/reset-password?') && str_contains($url, 'token=');
    });
});

it('resets the password and signs out every device', function () {
    $user = User::factory()->create(['email' => 'jane@example.com']);
    $user->createToken('old phone');
    $token = Password::createToken($user);

    $this->postJson('/api/v1/auth/reset-password', [
        'token' => $token,
        'email' => 'jane@example.com',
        'password' => 'newpass123',
        'password_confirmation' => 'newpass123',
    ])->assertOk();

    expect($user->tokens()->count())->toBe(0);
    $this->postJson('/api/v1/auth/login', ['email' => 'jane@example.com', 'password' => 'newpass123', 'device_name' => 'd'])->assertOk();
});

it('rejects an invalid reset token', function () {
    User::factory()->create(['email' => 'jane@example.com']);

    $this->postJson('/api/v1/auth/reset-password', [
        'token' => 'wrong',
        'email' => 'jane@example.com',
        'password' => 'newpass123',
        'password_confirmation' => 'newpass123',
    ])->assertUnprocessable();
});
