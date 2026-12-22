<?php

use App\Models\Addon;
use App\Models\EventCategory;
use App\Models\Hospital;
use App\Models\User;
use App\Support\GeoPoint;
use Laravel\Sanctum\Sanctum;

it('lists only active items in display order', function () {
    Sanctum::actingAs(User::factory()->create());
    Addon::query()->create(['name' => 'Second', 'sort_order' => 2]);
    Addon::query()->create(['name' => 'First', 'sort_order' => 1]);
    Addon::query()->create(['name' => 'Hidden', 'is_active' => false]);
    EventCategory::query()->create(['name' => 'Concert']);
    Hospital::query()->create(['name' => 'General', 'address' => 'A', 'location' => new GeoPoint(40, -74)]);
    Hospital::query()->create(['name' => 'Closed', 'address' => 'B', 'location' => new GeoPoint(40, -74), 'is_active' => false]);

    $this->getJson('/api/v1/addons')->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.name', 'First')
        ->assertJsonPath('data.1.name', 'Second');
    $this->getJson('/api/v1/event-categories')->assertOk()->assertJsonPath('data.0.name', 'Concert');
    $this->getJson('/api/v1/hospitals')->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.lat', 40);
});
