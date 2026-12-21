<?php

use App\Enums\BookingStatus;
use App\Enums\BookingType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained('users')->restrictOnDelete();
            $table->enum('type', BookingType::values());
            $table->enum('status', BookingStatus::values())->default(BookingStatus::Requested->value)->index();

            $table->string('pickup_address');
            $table->geography('pickup_location', subtype: 'point', srid: 4326);
            $table->string('dropoff_address')->nullable();
            $table->geography('dropoff_location', subtype: 'point', srid: 4326)->nullable();
            $table->foreignId('hospital_id')->nullable()->constrained()->nullOnDelete();

            $table->timestampTz('starts_at')->index();
            $table->timestampTz('ends_at')->nullable();
            $table->unsignedSmallInteger('ambulance_count')->default(1);

            // Personal transport. Encrypted at rest, so stored as text.
            $table->text('patient_name')->nullable();
            $table->text('patient_phone')->nullable();
            $table->text('notes')->nullable();

            // Event cover.
            $table->foreignId('event_category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('event_name')->nullable();
            $table->unsignedInteger('expected_attendees')->nullable();

            $table->unsignedInteger('distance_m')->nullable();
            $table->unsignedInteger('duration_s')->nullable();

            $table->unsignedBigInteger('quote_amount_cents')->nullable();
            $table->text('quote_note')->nullable();
            $table->timestampTz('quoted_at')->nullable();
            $table->foreignId('quoted_by')->nullable()->constrained('users')->nullOnDelete();

            $table->text('decline_reason')->nullable();
            $table->text('cancel_reason')->nullable();
            $table->foreignId('cancelled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestampTz('cancelled_at')->nullable();

            $table->timestampsTz();

            $table->index(['customer_id', 'status']);
        });

        DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_ambulance_count_positive CHECK (ambulance_count >= 1)');
        DB::statement('ALTER TABLE bookings ADD CONSTRAINT bookings_ends_after_starts CHECK (ends_at IS NULL OR ends_at > starts_at)');

        Schema::create('booking_addon', function (Blueprint $table) {
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('addon_id')->constrained()->restrictOnDelete();
            $table->unsignedSmallInteger('quantity')->default(1);
            $table->primary(['booking_id', 'addon_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_addon');
        Schema::dropIfExists('bookings');
    }
};
