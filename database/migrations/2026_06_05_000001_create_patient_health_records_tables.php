<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('patient_health_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->enum('record_type', [
                'allergy',
                'chronic_condition',
                'past_surgery',
                'current_medication',
                'vaccination',
                'lab_result',
            ]);
            $table->string('title');
            $table->text('description')->nullable();
            $table->date('recorded_date')->nullable();
            $table->timestamps();

            $table->index(['patient_id', 'record_type']);
        });

        Schema::create('patient_vitals_log', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->unsignedSmallInteger('heart_rate')->nullable();
            $table->string('blood_pressure', 20)->nullable();
            $table->decimal('glucose_level', 6, 2)->nullable();
            $table->decimal('weight_kg', 5, 2)->nullable();
            $table->decimal('height_cm', 5, 2)->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('logged_at');
            $table->timestamps();

            $table->index(['patient_id', 'logged_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('patient_vitals_log');
        Schema::dropIfExists('patient_health_records');
    }
};
