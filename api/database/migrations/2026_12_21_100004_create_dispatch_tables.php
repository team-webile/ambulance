<?php

use App\Enums\AssignmentStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ambulance_id')->constrained()->restrictOnDelete();
            $table->foreignId('driver_id')->constrained('users')->restrictOnDelete();
            $table->enum('status', AssignmentStatus::values())->default(AssignmentStatus::Assigned->value)->index();
            $table->foreignId('assigned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('started_at')->nullable();
            $table->timestampTz('completed_at')->nullable();
            $table->timestampsTz();

            $table->unique(['booking_id', 'ambulance_id']);
            $table->index(['driver_id', 'status']);
        });

        Schema::create('assignment_locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assignment_id')->constrained('booking_assignments')->cascadeOnDelete();
            $table->geography('location', subtype: 'point', srid: 4326);
            $table->float('heading')->nullable();
            $table->float('speed')->nullable();
            $table->float('accuracy')->nullable();
            $table->timestampTz('recorded_at');

            $table->index(['assignment_id', 'recorded_at']);
        });

        Schema::create('status_history', function (Blueprint $table) {
            $table->id();
            $table->morphs('subject');
            $table->string('from_status')->nullable();
            $table->string('to_status');
            $table->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('note')->nullable();
            $table->timestampTz('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('status_history');
        Schema::dropIfExists('assignment_locations');
        Schema::dropIfExists('booking_assignments');
    }
};
