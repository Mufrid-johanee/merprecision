<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('doctors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('name', 100);
            $table->string('bmdc_number', 50)->unique();
            $table->decimal('consultation_fee', 8, 2)->index();
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending')->index();
            $table->boolean('is_online')->default(false)->index();
            $table->timestamps();
        });

        Schema::create('doctor_specializations', function (Blueprint $table) {
            $table->foreignId('doctor_id')->constrained('doctors')->onDelete('cascade');
            $table->string('specialty', 100);
            $table->primary(['doctor_id', 'specialty']);
        });

        Schema::create('doctor_availability', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained('doctors')->onDelete('cascade');
            $table->tinyInteger('day_of_week')->index();
            $table->time('start_time');
            $table->time('end_time');
        });

        Schema::create('doctor_blocked_dates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained('doctors')->onDelete('cascade');
            $table->date('blocked_date')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('doctor_blocked_dates');
        Schema::dropIfExists('doctor_availability');
        Schema::dropIfExists('doctor_specializations');
        Schema::dropIfExists('doctors');
    }
};
