<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('medicine_brands', function (Blueprint $table) {
            $table->id();
            $table->foreignId('medicine_id')->constrained('medicines')->onDelete('cascade');
            $table->string('brand_name', 255);
            $table->string('dosage_form', 50)->nullable();
            $table->string('strength', 50)->nullable();
            $table->string('manufacturer', 255)->nullable();
            
            // Fulltext index for commercial searches
            $table->fulltext('brand_name');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('medicine_brands');
    }
};
