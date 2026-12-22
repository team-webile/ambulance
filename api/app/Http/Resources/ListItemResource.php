<?php

namespace App\Http\Resources;

use App\Models\Addon;
use App\Models\EventCategory;
use App\Models\Hospital;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Reference lists the booking form needs: add-ons, event categories and hospitals.
 *
 * @mixin Addon|EventCategory|Hospital
 */
class ListItemResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $resource = $this->resource;

        return match (true) {
            $resource instanceof Hospital => [
                'id' => $resource->id,
                'name' => $resource->name,
                'address' => $resource->address,
                ...$resource->location->toArray(),
            ],
            $resource instanceof Addon => [
                'id' => $resource->id,
                'name' => $resource->name,
                'description' => $resource->description,
            ],
            default => ['id' => $resource->id, 'name' => $resource->name],
        };
    }
}
