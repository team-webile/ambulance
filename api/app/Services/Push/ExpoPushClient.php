<?php

namespace App\Services\Push;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Expo's push service, which delivers to both iOS (APNs) and Android (FCM).
 * https://docs.expo.dev/push-notifications/sending-notifications/
 */
class ExpoPushClient
{
    private const URL = 'https://exp.host/--/api/v2/push/send';

    /**
     * @param  list<string>  $tokens
     * @return list<string> tokens Expo says are no longer registered, to be forgotten
     */
    public function send(array $tokens, PushMessage $message): array
    {
        $gone = [];

        foreach (array_chunk($tokens, 100) as $chunk) {
            $payload = array_map(fn (string $token) => [
                'to' => $token,
                'title' => $message->title,
                'body' => $message->body,
                'data' => (object) $message->data,
                'sound' => 'default',
                'priority' => 'high',
            ], $chunk);

            $request = Http::acceptJson()->timeout(10)->retry(2, 500, throw: false);
            $token = config('services.expo.access_token');

            if (is_string($token) && $token !== '') {
                $request = $request->withToken($token);
            }

            $response = $request->post(self::URL, $payload);

            if (! $response->successful()) {
                // A thrown error makes the queued notification retry later.
                $response->throw();
            }

            foreach ((array) $response->json('data', []) as $index => $ticket) {
                if (($ticket['status'] ?? null) !== 'error') {
                    continue;
                }

                if (($ticket['details']['error'] ?? null) === 'DeviceNotRegistered') {
                    $gone[] = $chunk[$index];
                } else {
                    Log::warning('Expo push failed.', ['error' => $ticket['message'] ?? null]);
                }
            }
        }

        return $gone;
    }
}
