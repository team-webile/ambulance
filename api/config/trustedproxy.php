<?php

return [
    // Load balancer or proxy in front of the app (for example Cloudflare or a cloud load balancer),
    // so client IPs, HTTPS detection and rate limits work. Comma-separated IPs or CIDRs, or "*" to trust any.
    'proxies' => env('TRUSTED_PROXIES') === '*' ? '*' : array_filter(explode(',', (string) env('TRUSTED_PROXIES', ''))),
];
