<?php

namespace App\Notifications\Channels;

use App\Models\DeviceToken;
use App\Models\User;
use App\Notifications\AppNotification;
use App\Services\Push\ExpoPushClient;

/**
 * Sends a notification to every phone the user is signed in on, and forgets tokens of uninstalled apps.
 */
class ExpoPushChannel
{
    public function __construct(private readonly ExpoPushClient $client) {}

    public function send(User $user, AppNotification $notification): void
    {
        /** @var list<string> $tokens */
        $tokens = $user->deviceTokens()->pluck('expo_push_token')->all();

        if ($tokens === []) {
            return;
        }

        $gone = $this->client->send($tokens, $notification->toPush($user));

        if ($gone !== []) {
            DeviceToken::query()->whereIn('expo_push_token', $gone)->delete();
        }
    }
}
