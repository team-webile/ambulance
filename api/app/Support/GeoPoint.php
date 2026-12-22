<?php

namespace App\Support;

use InvalidArgumentException;
use JsonSerializable;

/**
 * A WGS84 map point (latitude, longitude), stored in PostGIS as geography(Point, 4326).
 */
final readonly class GeoPoint implements JsonSerializable
{
    public function __construct(
        public float $lat,
        public float $lng,
    ) {
        if ($lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
            throw new InvalidArgumentException("Invalid coordinates: {$lat}, {$lng}");
        }
    }

    /**
     * Parse the hex EWKB that Postgres returns for a geography point.
     */
    public static function fromEwkbHex(string $hex): self
    {
        $bytes = hex2bin($hex);

        if ($bytes === false || strlen($bytes) < 21) {
            throw new InvalidArgumentException('Not a WKB point.');
        }

        $littleEndian = ord($bytes[0]) === 1;
        $type = unpack($littleEndian ? 'V' : 'N', substr($bytes, 1, 4))[1];
        $hasSrid = ($type & 0x20000000) !== 0;

        if (($type & 0xFF) !== 1) {
            throw new InvalidArgumentException('WKB geometry is not a point.');
        }

        $offset = $hasSrid ? 9 : 5;
        $format = $littleEndian ? 'e' : 'E';
        $x = unpack($format, substr($bytes, $offset, 8))[1];
        $y = unpack($format, substr($bytes, $offset + 8, 8))[1];

        return new self(lat: $y, lng: $x);
    }

    /**
     * SQL that builds this point. Both values are floats, so they are safe to inline.
     */
    public function toSql(): string
    {
        return sprintf('ST_SetSRID(ST_MakePoint(%.7F, %.7F), 4326)::geography', $this->lng, $this->lat);
    }

    /**
     * @return array{lat: float, lng: float}
     */
    public function toArray(): array
    {
        return ['lat' => $this->lat, 'lng' => $this->lng];
    }

    /**
     * @return array{lat: float, lng: float}
     */
    public function jsonSerialize(): array
    {
        return $this->toArray();
    }
}
