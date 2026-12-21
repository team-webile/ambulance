<?php

namespace Database\Seeders;

use App\Models\Addon;
use App\Models\EventCategory;
use App\Models\Setting;
use Illuminate\Database\Seeder;

/**
 * Starting lists that admins can edit later in the panel. Safe to run more than once.
 */
class ReferenceDataSeeder extends Seeder
{
    public function run(): void
    {
        $addons = [
            ['Oxygen', 'Patient needs oxygen during transport.'],
            ['Stair carry', 'Patient must be carried up or down more than 10 steps.'],
            ['Extra medic', 'An additional medic on board.'],
            ['Bariatric patient', 'Patient weighs over 250 lbs.'],
            ['Infection control', 'Patient has a known or suspected infectious illness.'],
        ];

        foreach ($addons as $order => [$name, $description]) {
            Addon::query()->firstOrCreate(['name' => $name], ['description' => $description, 'sort_order' => $order]);
        }

        $categories = ['Concert', 'Sports event', 'Festival', 'Conference', 'Private event'];

        foreach ($categories as $order => $name) {
            EventCategory::query()->firstOrCreate(['name' => $name], ['sort_order' => $order]);
        }

        foreach ([
            'company_name' => 'AAML',
            'contact_email' => null,
            'quote_expiry_hours' => 48,
            'terms_text' => null,
            'privacy_text' => null,
        ] as $key => $value) {
            if (Setting::query()->find($key) === null) {
                Setting::put($key, $value);
            }
        }
    }
}
