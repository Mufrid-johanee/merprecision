<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE users MODIFY role ENUM('patient','doctor','admin','pending') NOT NULL DEFAULT 'pending'");

        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'google_uid')) {
                $table->string('google_uid')->nullable()->unique()->after('google_id');
            }
            if (!Schema::hasColumn('users', 'google_email')) {
                $table->string('google_email')->nullable()->after('google_uid');
            }
            if (!Schema::hasColumn('users', 'google_avatar')) {
                $table->string('google_avatar', 512)->nullable()->after('google_email');
            }
            if (!Schema::hasColumn('users', 'google_name')) {
                $table->string('google_name')->nullable()->after('google_avatar');
            }
            if (!Schema::hasColumn('users', 'role_selected_at')) {
                $table->timestamp('role_selected_at')->nullable()->after('role');
            }
        });

        DB::table('users')->whereNotNull('firebase_uid')->whereNull('google_uid')->update([
            'google_uid' => DB::raw('firebase_uid'),
        ]);

        DB::table('users')->whereNotNull('email')->whereNull('google_email')->update([
            'google_email' => DB::raw('email'),
        ]);

        DB::table('users')->whereNotNull('name')->whereNull('google_name')->update([
            'google_name' => DB::raw('name'),
        ]);

        DB::table('users')->where('role', '!=', 'pending')->whereNull('role_selected_at')->update([
            'role_selected_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $columns = ['google_email', 'google_avatar', 'google_name', 'role_selected_at'];
            foreach ($columns as $col) {
                if (Schema::hasColumn('users', $col)) {
                    $table->dropColumn($col);
                }
            }
            if (Schema::hasColumn('users', 'google_uid')) {
                $table->dropUnique(['google_uid']);
                $table->dropColumn('google_uid');
            }
        });

        DB::statement("ALTER TABLE users MODIFY role ENUM('patient','doctor','admin') NOT NULL DEFAULT 'patient'");
    }
};
