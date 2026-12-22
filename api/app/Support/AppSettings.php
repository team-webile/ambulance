<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;

/**
 * Typed access to the settings admins change in the panel (Settings page). Cached until the next save.
 */
final class AppSettings
{
    public const DEFAULTS = [
        'company_name' => 'AAML',
        'contact_email' => null,
        'contact_phone' => null,
        'quote_expiry_hours' => 48,
        'terms_text' => null,
        'privacy_text' => null,
    ];

    private const CACHE_KEY = 'aaml:settings';

    /**
     * @return array{company_name: string, contact_email: ?string, contact_phone: ?string, quote_expiry_hours: int, terms_text: ?string, privacy_text: ?string}
     */
    public static function all(): array
    {
        /** @var array<string, mixed> $stored */
        $stored = Cache::rememberForever(self::CACHE_KEY, fn (): array => Setting::query()
            ->whereIn('key', array_keys(self::DEFAULTS))
            ->pluck('value', 'key')
            ->all());

        $values = [...self::DEFAULTS, ...array_filter($stored, fn ($value) => $value !== null && $value !== '')];

        return [
            'company_name' => (string) $values['company_name'],
            'contact_email' => self::text($values['contact_email']),
            'contact_phone' => self::text($values['contact_phone']),
            'quote_expiry_hours' => max(0, (int) $values['quote_expiry_hours']),
            'terms_text' => self::text($values['terms_text']),
            'privacy_text' => self::text($values['privacy_text']),
        ];
    }

    /**
     * @param  array<string, mixed>  $values
     */
    public static function save(array $values): void
    {
        foreach (array_intersect_key($values, self::DEFAULTS) as $key => $value) {
            Setting::put($key, $value === '' ? null : $value);
        }

        Cache::forget(self::CACHE_KEY);
    }

    public static function companyName(): string
    {
        return self::all()['company_name'];
    }

    /**
     * Hours a quote stays payable. 0 means quotes don't expire.
     */
    public static function quoteExpiryHours(): int
    {
        return self::all()['quote_expiry_hours'];
    }

    private static function text(mixed $value): ?string
    {
        return is_string($value) && trim($value) !== '' ? $value : null;
    }
}
