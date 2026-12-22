<?php

use App\Enums\AmbulanceStatus;
use App\Enums\AssignmentStatus;
use App\Enums\BookingStatus;
use App\Enums\UserRole;
use App\Filament\Resources\Admins\Pages\ManageAdmins;
use App\Filament\Resources\Ambulances\Pages\ManageAmbulances;
use App\Filament\Resources\Bookings\Pages\ViewBooking;
use App\Filament\Resources\Customers\Pages\ManageCustomers;
use App\Filament\Resources\Drivers\Pages\ManageDrivers;
use App\Models\Ambulance;
use App\Models\User;
use App\Services\DispatchWorkflow;
use Filament\Actions\Testing\TestAction;
use Livewire\Livewire;

beforeEach(function () {
    $this->admin = User::factory()->admin()->create(['name' => 'Ada Admin']);
    $this->actingAs($this->admin);
    $this->driver = User::factory()->driver()->create(['name' => 'Sam Driver']);
});

it('assigns crews to a paid booking until every ambulance has one', function () {
    $booking = makeConfirmedBooking(attributes: ['ambulance_count' => 2]);
    $first = makeAmbulance('AAML-01');
    $second = makeAmbulance('AAML-02');
    $broken = makeAmbulance('AAML-03');
    $broken->update(['status' => AmbulanceStatus::OutOfService]);
    $otherDriver = User::factory()->driver()->create(['name' => 'Alex Medic']);

    $page = Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->assertActionVisible('assignCrew')
        ->assertActionHidden('removeCrew')
        ->assertSee('0 of 2 assigned');

    $page->mountAction('assignCrew')
        ->assertFormFieldExists('ambulance_id', fn ($field) => array_keys($field->getOptions()) === [$first->id, $second->id])
        ->setActionData(['ambulance_id' => $first->id, 'driver_id' => $this->driver->id])
        ->callMountedAction()
        ->assertNotified('Crew assigned.');

    $page->callAction('assignCrew', data: ['ambulance_id' => $second->id, 'driver_id' => $otherDriver->id])
        ->assertNotified('Crew assigned.')
        ->assertActionHidden('assignCrew')
        ->assertActionVisible('removeCrew')
        ->assertSee('Sam Driver')
        ->assertSee('Alex Medic')
        ->assertSee('2 of 2 assigned');

    expect($booking->refresh()->status)->toBe(BookingStatus::Assigned);
});

it('notes a driver\'s other jobs on the same day', function () {
    $booking = makeConfirmedBooking(attributes: ['starts_at' => now()->addDay()->setTime(14, 0)]);
    app(DispatchWorkflow::class)->assign(
        makeConfirmedBooking(attributes: ['starts_at' => now()->addDay()->setTime(9, 0)]),
        makeAmbulance('AAML-09'),
        $this->driver,
        $this->admin,
    );

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->mountAction('assignCrew')
        ->assertFormFieldExists('driver_id', fn ($field) => $field->getOptions() === [$this->driver->id => 'Sam Driver · 1 other job that day']);
});

it('removes a crew that has not started', function () {
    $booking = makeConfirmedBooking();
    app(DispatchWorkflow::class)->assign($booking, makeAmbulance(), $this->driver, $this->admin);
    $crew = $booking->assignments()->first();

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->callAction('removeCrew', data: ['assignment_id' => $crew->id])
        ->assertNotified('Crew removed.')
        ->assertActionVisible('assignCrew');

    expect($booking->refresh()->status)->toBe(BookingStatus::Confirmed)
        ->and($booking->assignments()->count())->toBe(0);
});

it('shows crew progress once the job is underway', function () {
    $booking = makeConfirmedBooking();
    $crew = app(DispatchWorkflow::class)->assign($booking, makeAmbulance(), $this->driver, $this->admin);
    app(DispatchWorkflow::class)->advance($crew, AssignmentStatus::EnRoute, $this->driver);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->assertSee('On the way')
        ->assertActionHidden('assignCrew')
        ->assertActionHidden('removeCrew');
});

it('manages the fleet', function () {
    $onJob = makeAmbulance('AAML-01');
    $onJob->update(['status' => AmbulanceStatus::OnJob]);

    Livewire::test(ManageAmbulances::class)
        ->assertCanSeeTableRecords([$onJob])
        ->assertSee('On a job')
        ->callAction('create', data: ['call_sign' => 'AAML-07', 'plate_number' => 'XYZ-7', 'type' => 'ALS', 'status' => 'available'])
        ->assertHasNoActionErrors()
        ->callAction('create', data: ['call_sign' => 'AAML-07', 'plate_number' => 'XYZ-8', 'status' => 'available'])
        ->assertHasActionErrors(['call_sign' => 'unique']);

    expect(Ambulance::query()->where('call_sign', 'AAML-07')->value('type'))->toBe('ALS');
});

it('creates driver accounts that can sign in to the app', function () {
    Livewire::test(ManageDrivers::class)
        ->callAction('create', data: ['name' => 'New Driver', 'email' => 'New.Driver@Example.com', 'phone' => '+15550009999', 'password' => 'secret123'])
        ->assertHasNoActionErrors();

    $driver = User::query()->where('email', 'new.driver@example.com')->firstOrFail();
    expect($driver->role)->toBe(UserRole::Driver);

    $this->postJson('/api/v1/auth/login', ['email' => 'new.driver@example.com', 'password' => 'secret123', 'device_name' => 'Phone', 'role' => 'driver'])
        ->assertOk();
});

it('lists each kind of account on its own page', function () {
    $customer = User::factory()->create();

    Livewire::test(ManageDrivers::class)->assertCanSeeTableRecords([$this->driver])->assertCanNotSeeTableRecords([$customer, $this->admin]);
    Livewire::test(ManageCustomers::class)->assertCanSeeTableRecords([$customer])->assertCanNotSeeTableRecords([$this->driver, $this->admin]);
    Livewire::test(ManageAdmins::class)->assertCanSeeTableRecords([$this->admin])->assertCanNotSeeTableRecords([$this->driver, $customer]);
});

it('disables a driver, signing them out and taking them off duty', function () {
    $this->driver->forceFill(['on_duty' => true])->save();
    $this->driver->createToken('phone');

    Livewire::test(ManageDrivers::class)
        ->callAction(TestAction::make('toggleActive')->table($this->driver))
        ->assertNotified('Account disabled.');

    $this->driver->refresh();
    expect($this->driver->is_active)->toBeFalse()
        ->and($this->driver->on_duty)->toBeFalse()
        ->and($this->driver->tokens()->count())->toBe(0);
});

it('does not let an admin disable their own account', function () {
    Livewire::test(ManageAdmins::class)
        ->assertActionHidden(TestAction::make('toggleActive')->table($this->admin));
});
