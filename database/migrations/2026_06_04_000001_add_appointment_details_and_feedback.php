<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            $table->string('reason')->nullable()->after('status');
            $table->text('symptoms')->nullable()->after('reason');
            $table->text('consultation_notes')->nullable()->after('symptoms');
        });

        Schema::create('doctor_reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('appointment_id')->unique()->constrained('appointments')->cascadeOnDelete();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->foreignId('doctor_id')->constrained('doctors')->cascadeOnDelete();
            $table->unsignedTinyInteger('rating');
            $table->text('comment')->nullable();
            $table->timestamps();

            $table->index(['doctor_id', 'created_at']);
        });

        Schema::create('platform_feedbacks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name')->nullable();
            $table->string('email')->nullable();
            $table->unsignedTinyInteger('rating');
            $table->enum('category', ['general', 'bug', 'feature', 'experience'])->default('general');
            $table->text('comment');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_feedbacks');
        Schema::dropIfExists('doctor_reviews');

        Schema::table('appointments', function (Blueprint $table) {
            $table->dropColumn(['reason', 'symptoms', 'consultation_notes']);
        });
    }
};
