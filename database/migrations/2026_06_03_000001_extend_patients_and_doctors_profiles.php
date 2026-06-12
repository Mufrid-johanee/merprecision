<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->string('firebase_uid', 128)->nullable()->unique()->after('user_id');
            $table->string('division', 80)->nullable()->after('blood_group');
            $table->string('village', 120)->nullable()->after('upazila');
            $table->boolean('profile_completed')->default(false)->after('village');
        });

        DB::table('patients')->where('upazila', 'Unknown')->update(['profile_completed' => false]);

        Schema::table('doctors', function (Blueprint $table) {
            $table->string('firebase_uid', 128)->nullable()->unique()->after('user_id');
            $table->date('dob')->nullable()->after('name');
            $table->string('gender', 20)->nullable()->after('dob');
            $table->string('degree', 50)->nullable()->after('bmdc_number');
            $table->string('medical_college', 150)->nullable()->after('degree');
            $table->unsignedSmallInteger('passing_year')->nullable()->after('medical_college');
            $table->unsignedTinyInteger('years_of_experience')->nullable()->after('passing_year');
            $table->json('consultation_types')->nullable()->after('years_of_experience');
            $table->json('languages')->nullable()->after('consultation_types');
            $table->json('available_days')->nullable()->after('languages');
            $table->time('schedule_start_time')->nullable()->after('available_days');
            $table->time('schedule_end_time')->nullable()->after('schedule_start_time');
            $table->string('bmdc_certificate_path', 255)->nullable()->after('schedule_end_time');
            $table->decimal('average_rating', 3, 2)->default(0)->after('is_online');
        });
    }

    public function down(): void
    {
        Schema::table('patients', function (Blueprint $table) {
            $table->dropColumn(['firebase_uid', 'division', 'village', 'profile_completed']);
        });

        Schema::table('doctors', function (Blueprint $table) {
            $table->dropColumn([
                'firebase_uid', 'dob', 'gender', 'degree', 'medical_college',
                'passing_year', 'years_of_experience', 'consultation_types',
                'languages', 'available_days', 'schedule_start_time',
                'schedule_end_time', 'bmdc_certificate_path', 'average_rating',
            ]);
        });
    }
};
