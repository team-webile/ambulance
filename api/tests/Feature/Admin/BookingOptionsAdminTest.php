<?php

use App\Filament\Resources\Addons\Pages\ManageAddons;
use App\Filament\Resources\Hospitals\Pages\ManageHospitals;
use App\Models\Addon;
use App\Models\Hospital;
use App\Models\User;
use App\Support\GeoPoint;
use Livewire\Livewire;

beforeEach(fn () => $this->actingAs(User::factory()->admin()->create()));

it('creates add-ons', function () {
    Livewire::test(ManageAddons::class)
        ->callAction('create', data: ['name' => 'Wheelchair', 'description' => 'Wheelchair on board', 'sort_order' => 3, 'is_active' => true])
        ->assertHasNoActionErrors();

    expect(Addon::query()->sole())->name->toBe('Wheelchair')->sort_order->toBe(3);
});

it('creates and edits hospitals from latitude and longitude', function () {
    Livewire::test(ManageHospitals::class)
        ->callAction('create', data: ['name' => 'General', 'address' => '1 Health Way', 'lat' => '40.75', 'lng' => '-73.99', 'is_active' => true])
        ->assertHasNoActionErrors();

    $hospital = Hospital::query()->sole();
    expect($hospital->location)->toEqual(new GeoPoint(40.75, -73.99));

    Livewire::test(ManageHospitals::class)
        ->mountTableAction('edit', $hospital)
        ->assertTableActionDataSet(['lat' => 40.75, 'lng' => -73.99]);

    Livewire::test(ManageHospitals::class)
        ->callTableAction('edit', $hospital, data: ['lat' => '41', 'lng' => '-74'])
        ->assertHasNoTableActionErrors();

    expect($hospital->fresh()->location)->toEqual(new GeoPoint(41, -74));
});

it('rejects impossible coordinates', function () {
    Livewire::test(ManageHospitals::class)
        ->callAction('create', data: ['name' => 'X', 'address' => 'Y', 'lat' => '95', 'lng' => '0'])
        ->assertHasActionErrors(['lat']);
});
