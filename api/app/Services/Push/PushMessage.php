<?php

namespace App\Services\Push;

final readonly class PushMessage
{
    /**
     * @param  array<string, int|string>  $data  read by the app when the notification is tapped
     */
    public function __construct(
        public string $title,
        public string $body,
        public array $data = [],
    ) {}
}
