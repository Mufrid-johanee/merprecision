<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE pharmacy_orders MODIFY COLUMN status ENUM(
            'pending',
            'pending_doctor_approval',
            'paid',
            'approved',
            'rejected',
            'cancelled',
            'emergency_pending',
            'placed',
            'fulfilled'
        ) NOT NULL DEFAULT 'pending'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE pharmacy_orders MODIFY COLUMN status ENUM(
            'pending',
            'pending_doctor_approval',
            'approved',
            'rejected',
            'cancelled',
            'emergency_pending',
            'placed',
            'fulfilled'
        ) NOT NULL DEFAULT 'pending'");
    }
};
