<?php

use App\Enums\AmbulanceStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ambulances', function (Blueprint $table) {
            $table->id();
            $table->string('call_sign')->unique();
            $table->string('plate_number')->unique();
            $table->string('type')->nullable();
            $table->enum('status', AmbulanceStatus::values())->default(AmbulanceStatus::Available->value)->index();
            $table->text('notes')->nullable();
            $table->timestampsTz();
        });

        Schema::create('hospitals', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('address');
            $table->geography('location', subtype: 'point', srid: 4326)->spatialIndex();
            $table->string('phone', 32)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
        });

        Schema::create('event_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestampsTz();
        });

        Schema::create('addons', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('addons');
        Schema::dropIfExists('event_categories');
        Schema::dropIfExists('hospitals');
        Schema::dropIfExists('ambulances');
    }
};
