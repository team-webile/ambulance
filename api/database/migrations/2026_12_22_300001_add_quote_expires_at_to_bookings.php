<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            // Set when a quote is sent, from the quote_expiry_hours setting. Null means it doesn't expire.
            $table->timestampTz('quote_expires_at')->nullable()->after('quoted_at');
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('quote_expires_at');
        });
    }
};
