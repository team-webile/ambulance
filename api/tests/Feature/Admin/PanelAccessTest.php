<?php

use App\Models\User;

it('lets active admins into the panel', function () {
    $this->actingAs(User::factory()->admin()->create())->get('/admin')->assertOk();
});

it('keeps everyone else out of the panel', function (Closure $makeUser) {
    $this->actingAs($makeUser())->get('/admin')->assertForbidden();
})->with([
    'customer' => fn () => User::factory()->create(),
    'driver' => fn () => User::factory()->driver()->create(),
    'disabled admin' => fn () => User::factory()->admin()->inactive()->create(),
]);

it('sends guests to the login page', function () {
    $this->get('/admin')->assertRedirect('/admin/login');
});
