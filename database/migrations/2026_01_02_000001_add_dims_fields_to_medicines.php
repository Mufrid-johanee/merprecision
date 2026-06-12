<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('medicines', function (Blueprint $table) {
            $table->text('indications')->nullable()->after('drug_class');
            $table->text('contraindications')->nullable();
            $table->text('dosage_adult')->nullable();
            $table->text('dosage_pediatric')->nullable();
            $table->text('side_effects')->nullable();
            $table->text('precautions')->nullable();
            $table->string('storage', 255)->nullable();
            $table->string('pregnancy_category', 10)->nullable();
            $table->boolean('lactation_safe')->default(true);
            $table->string('atc_code', 20)->nullable();
        });

        Schema::table('medicine_brands', function (Blueprint $table) {
            $table->string('pack_size', 50)->nullable()->after('manufacturer');
            $table->decimal('price_bdt', 10, 2)->nullable();
            $table->boolean('is_otc')->default(true);
            $table->boolean('is_available')->default(true);
        });
    }

    public function down(): void
    {
        Schema::table('medicines', function (Blueprint $table) {
            $table->dropColumn([
                'indications', 'contraindications', 'dosage_adult', 'dosage_pediatric',
                'side_effects', 'precautions', 'storage', 'pregnancy_category',
                'lactation_safe', 'atc_code',
            ]);
        });

        Schema::table('medicine_brands', function (Blueprint $table) {
            $table->dropColumn(['pack_size', 'price_bdt', 'is_otc', 'is_available']);
        });
    }
};
