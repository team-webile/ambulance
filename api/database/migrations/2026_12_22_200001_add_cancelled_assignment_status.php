<?php

use App\Enums\AssignmentStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Assignments on a cancelled booking are kept, marked cancelled, so the driver sees what happened.
 */
return new class extends Migration
{
    public function up(): void
    {
        $this->allow(AssignmentStatus::values());
    }

    public function down(): void
    {
        DB::table('booking_assignments')->where('status', 'cancelled')->delete();
        $this->allow(array_values(array_diff(AssignmentStatus::values(), ['cancelled'])));
    }

    /**
     * @param  list<string>  $statuses
     */
    private function allow(array $statuses): void
    {
        $list = implode(', ', array_map(fn (string $status) => DB::getPdo()->quote($status), $statuses));

        DB::statement('alter table booking_assignments drop constraint booking_assignments_status_check');
        DB::statement("alter table booking_assignments add constraint booking_assignments_status_check check (status in ({$list}))");
    }
};
