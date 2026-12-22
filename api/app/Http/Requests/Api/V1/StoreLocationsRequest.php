<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class StoreLocationsRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'points' => ['required', 'array', 'min:1', 'max:200'],
            'points.*.lat' => ['required', 'numeric', 'between:-90,90'],
            'points.*.lng' => ['required', 'numeric', 'between:-180,180'],
            'points.*.heading' => ['nullable', 'numeric', 'between:0,360'],
            'points.*.speed' => ['nullable', 'numeric', 'min:0', 'max:150'],
            'points.*.accuracy' => ['nullable', 'numeric', 'min:0'],
            'points.*.recorded_at' => ['required', 'date'],
        ];
    }
}
