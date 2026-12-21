<?php

use App\Support\GeoPoint;

it('parses PostGIS EWKB hex with and without an SRID', function () {
    // Values returned by Postgres for SRID=4326;POINT(-74.006 40.7128).
    $point = GeoPoint::fromEwkbHex('0101000020E6100000AAF1D24D628052C05E4BC8073D5B4440');

    expect($point->lat)->toEqualWithDelta(40.7128, 0.000001)
        ->and($point->lng)->toEqualWithDelta(-74.006, 0.000001);

    $plain = GeoPoint::fromEwkbHex('0101000000AAF1D24D628052C05E4BC8073D5B4440');
    expect($plain)->toEqual($point);
});

it('rejects coordinates outside the globe', function (float $lat, float $lng) {
    new GeoPoint($lat, $lng);
})->with([[91, 0], [-91, 0], [0, 181], [0, -181]])->throws(InvalidArgumentException::class);

it('builds SQL from numbers only', function () {
    expect((new GeoPoint(40.5, -74.25))->toSql())
        ->toBe('ST_SetSRID(ST_MakePoint(-74.2500000, 40.5000000), 4326)::geography');
});
