<?php

use App\Enums\UserRole;
use App\Models\User;

$register = fn (array $overrides = []) => [
    'name' => 'Jane Doe',
    'email' => 'jane@example.com',
    'phone' => '+15551234567',
    'password' => 'secret123',
    'password_confirmation' => 'secret123',
    'device_name' => 'iPhone',
    ...$overrides,
];

it('registers a customer and returns a token', function () use ($register) {
    $response = $this->postJson('/api/v1/auth/register', $register(['email' => 'Jane@Example.COM']))
        ->assertCreated()
        ->assertJsonPath('user.role', 'customer')
        ->assertJsonPath('user.email', 'jane@example.com')
        ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'phone', 'role']]);

    $this->withToken($response->json('token'))->getJson('/api/v1/me')->assertOk();
});

it('ignores a role sent during registration', function () use ($register) {
    $this->postJson('/api/v1/auth/register', $register(['role' => 'admin']))->assertCreated();

    expect(User::query()->firstWhere('email', 'jane@example.com')->role)->toBe(UserRole::Customer);
});

it('validates registration', function () use ($register) {
    User::factory()->create(['email' => 'jane@example.com']);

    $this->postJson('/api/v1/auth/register', $register(['password_confirmation' => 'different1']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email', 'password']);
});

it('logs in customers and drivers', function (string $role) {
    $user = User::factory()->create(['email' => 'user@example.com', 'role' => UserRole::from($role)]);

    $this->postJson('/api/v1/auth/login', ['email' => 'USER@example.com', 'password' => 'password', 'device_name' => 'Pixel'])
        ->assertOk()
        ->assertJsonPath('user.id', $user->id)
        ->assertJsonPath('user.role', $role);
})->with(['customer', 'driver']);

it('refuses app login for admins, wrong passwords and disabled accounts', function (Closure $makeUser, string $password) {
    $makeUser();

    $this->postJson('/api/v1/auth/login', ['email' => 'user@example.com', 'password' => $password, 'device_name' => 'Pixel'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('email');
})->with([
    'admin' => [fn () => User::factory()->admin()->create(['email' => 'user@example.com']), 'password'],
    'wrong password' => [fn () => User::factory()->create(['email' => 'user@example.com']), 'nope'],
    'disabled' => [fn () => User::factory()->inactive()->create(['email' => 'user@example.com']), 'password'],
]);

it('logs out by revoking only the current token', function () {
    $user = User::factory()->create();
    $current = $user->createToken('phone')->plainTextToken;
    $user->createToken('tablet');

    $this->withToken($current)->postJson('/api/v1/auth/logout')->assertNoContent();

    expect($user->tokens()->pluck('name')->all())->toBe(['tablet']);
});

it('rate limits login attempts', function () {
    foreach (range(1, 5) as $_) {
        $this->postJson('/api/v1/auth/login', ['email' => 'a@example.com', 'password' => 'x', 'device_name' => 'd']);
    }

    $this->postJson('/api/v1/auth/login', ['email' => 'a@example.com', 'password' => 'x', 'device_name' => 'd'])
        ->assertTooManyRequests();
});

it('rejects requests without a token', function () {
    $this->getJson('/api/v1/me')->assertUnauthorized();
});
