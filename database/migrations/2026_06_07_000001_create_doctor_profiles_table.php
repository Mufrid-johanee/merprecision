<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('doctor_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->unique()->constrained('doctors')->cascadeOnDelete();
            $table->decimal('consultation_fee', 8, 2)->default(500);
            $table->timestamps();
        });

        foreach (DB::table('doctors')->orderBy('id')->get() as $doctor) {
            DB::table('doctor_profiles')->insert([
                'doctor_id' => $doctor->id,
                'consultation_fee' => $doctor->consultation_fee ?? 500,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('doctor_profiles');
    }
};
