<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('drug_interactions');

        Schema::create('drug_interactions', function (Blueprint $table) {
            $table->id();
            $table->string('drug_a', 120)->index();
            $table->string('drug_b', 120)->index();
            $table->enum('severity', ['HIGH', 'MEDIUM', 'LOW'])->index();
            $table->text('effect_description');
            $table->timestamps();
            $table->unique(['drug_a', 'drug_b']);
        });

        if (!Schema::hasColumn('prescriptions', 'interaction_overrides')) {
            Schema::table('prescriptions', function (Blueprint $table) {
                $table->json('interaction_overrides')->nullable()->after('advice');
            });
        }

        if (!Schema::hasColumn('prescription_medicines', 'frequency')) {
            Schema::table('prescription_medicines', function (Blueprint $table) {
                $table->string('frequency', 80)->nullable()->after('dosage');
            });
        }
    }

    public function down(): void
    {
        Schema::table('prescription_medicines', function (Blueprint $table) {
            $table->dropColumn('frequency');
        });

        Schema::table('prescriptions', function (Blueprint $table) {
            $table->dropColumn('interaction_overrides');
        });

        Schema::dropIfExists('drug_interactions');
    }
};
