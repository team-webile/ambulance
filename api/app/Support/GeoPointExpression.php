<?php

namespace App\Support;

use Illuminate\Contracts\Database\Query\Expression;
use Illuminate\Database\Grammar;

/**
 * The SQL for a point, which still remembers the point so the model can read it back before a refresh.
 *
 * Implements the expression contract instead of extending Laravel's Expression class, which only
 * accepts literal SQL. The SQL here is built from two floats only (see GeoPoint::toSql()).
 */
final readonly class GeoPointExpression implements Expression
{
    public function __construct(public GeoPoint $point) {}

    public function getValue(Grammar $grammar): string
    {
        return $this->point->toSql();
    }
}
