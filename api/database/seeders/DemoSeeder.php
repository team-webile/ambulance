<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Ambulance;
use App\Models\Hospital;
use App\Models\User;
use App\Support\GeoPoint;
use Illuminate\Database\Seeder;

/**
 * Demo accounts, fleet and hospitals for local and staging. Every account's password is "password".
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['admin@aaml.test', 'AAML Admin', UserRole::Admin],
            ['driver@aaml.test', 'Demo Driver', UserRole::Driver],
            ['driver2@aaml.test', 'Second Driver', UserRole::Driver],
            ['customer@aaml.test', 'Demo Customer', UserRole::Customer],
        ] as [$email, $name, $role]) {
            $user = User::query()->firstOrNew(['email' => $email]);
            $user->fill(['name' => $name, 'password' => 'password']);
            $user->role = $role;
            $user->email_verified_at = now();
            $user->save();
        }

        foreach (['AAML-01', 'AAML-02', 'AAML-03'] as $i => $callSign) {
            Ambulance::query()->firstOrCreate(
                ['call_sign' => $callSign],
                ['plate_number' => 'DEMO-'.($i + 101), 'type' => 'BLS'],
            );
        }

        foreach ([
            ['Sample General Hospital', '100 Main Street', new GeoPoint(40.7128, -74.0060)],
            ['Sample Medical Center', '200 Park Avenue', new GeoPoint(40.7306, -73.9866)],
        ] as [$name, $address, $location]) {
            Hospital::query()->firstOrCreate(['name' => $name], ['address' => $address, 'location' => $location]);
        }
    }
}
