<?php

use App\Models\DeviceToken;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

it('registers a push token and moves it to the latest user on that device', function () {
    $first = User::factory()->create();
    $second = User::factory()->create();
    $token = 'ExponentPushToken[abc123]';

    Sanctum::actingAs($first);
    $this->postJson('/api/v1/me/device-tokens', ['token' => $token, 'platform' => 'ios'])->assertNoContent();

    Sanctum::actingAs($second);
    $this->postJson('/api/v1/me/device-tokens', ['token' => $token, 'platform' => 'ios'])->assertNoContent();

    expect(DeviceToken::query()->count())->toBe(1)
        ->and(DeviceToken::query()->first()->user_id)->toBe($second->id);
});

it('rejects tokens that are not Expo push tokens', function () {
    Sanctum::actingAs(User::factory()->create());

    $this->postJson('/api/v1/me/device-tokens', ['token' => 'random', 'platform' => 'web'])
        ->assertJsonValidationErrors(['token', 'platform']);
});

it('removes only the user\'s own token', function () {
    $owner = User::factory()->create();
    $owner->deviceTokens()->create(['expo_push_token' => 'ExpoPushToken[mine]', 'platform' => 'android']);

    Sanctum::actingAs(User::factory()->create());
    $this->deleteJson('/api/v1/me/device-tokens/'.urlencode('ExpoPushToken[mine]'))->assertNoContent();
    expect(DeviceToken::query()->count())->toBe(1);

    Sanctum::actingAs($owner);
    $this->deleteJson('/api/v1/me/device-tokens/'.urlencode('ExpoPushToken[mine]'))->assertNoContent();
    expect(DeviceToken::query()->count())->toBe(0);
});
