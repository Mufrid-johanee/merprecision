<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pharmacy_order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pharmacy_order_id')->constrained('pharmacy_orders')->cascadeOnDelete();
            $table->foreignId('medicine_brand_id')->nullable()->constrained('medicine_brands')->nullOnDelete();
            $table->string('medicine_name');
            $table->string('generic_name')->nullable();
            $table->string('strength')->nullable();
            $table->string('form')->nullable();
            $table->unsignedInteger('quantity')->default(1);
            $table->decimal('unit_price_bdt', 10, 2)->default(0);
            $table->decimal('line_total_bdt', 10, 2)->default(0);
            $table->timestamps();
        });

        Schema::table('pharmacy_orders', function (Blueprint $table) {
            $table->foreignId('prescription_id')->nullable()->after('appointment_id')->constrained('prescriptions')->nullOnDelete();
            $table->decimal('subtotal_amount', 10, 2)->default(0)->after('prescription_id');
            $table->decimal('discount_percent', 5, 2)->default(0)->after('subtotal_amount');
            $table->string('discount_reason')->nullable()->after('discount_percent');
            $table->decimal('total_amount', 10, 2)->default(0)->after('discount_reason');
            $table->string('rejection_reason')->nullable()->after('total_amount');
            $table->enum('placed_by', ['patient', 'doctor'])->default('patient')->after('rejection_reason');
        });

        // Migrate legacy single-line orders into pharmacy_order_items
        if (Schema::hasColumn('pharmacy_orders', 'medicine_name')) {
            $orders = \DB::table('pharmacy_orders')->get();
            foreach ($orders as $order) {
                if ($order->medicine_name) {
                    \DB::table('pharmacy_order_items')->insert([
                        'pharmacy_order_id' => $order->id,
                        'medicine_brand_id' => null,
                        'medicine_name' => $order->medicine_name,
                        'generic_name' => $order->generic_name,
                        'strength' => $order->strength,
                        'form' => $order->form,
                        'quantity' => $order->quantity ?? 1,
                        'unit_price_bdt' => $order->estimated_price_bdt ?? 0,
                        'line_total_bdt' => ($order->estimated_price_bdt ?? 0) * ($order->quantity ?? 1),
                        'created_at' => $order->created_at,
                        'updated_at' => $order->updated_at,
                    ]);
                    \DB::table('pharmacy_orders')->where('id', $order->id)->update([
                        'subtotal_amount' => ($order->estimated_price_bdt ?? 0) * ($order->quantity ?? 1),
                        'total_amount' => ($order->estimated_price_bdt ?? 0) * ($order->quantity ?? 1),
                        'placed_by' => 'patient',
                    ]);
                }
            }

            Schema::table('pharmacy_orders', function (Blueprint $table) {
                $table->dropColumn([
                    'medicine_name',
                    'generic_name',
                    'strength',
                    'form',
                    'quantity',
                    'is_emergency',
                    'estimated_price_bdt',
                ]);
            });
        }

        // Normalize status enum for cart-based workflow
        \DB::statement("ALTER TABLE pharmacy_orders MODIFY COLUMN status ENUM(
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

    public function down(): void
    {
        Schema::dropIfExists('pharmacy_order_items');

        Schema::table('pharmacy_orders', function (Blueprint $table) {
            $table->dropForeign(['prescription_id']);
            $table->dropColumn([
                'prescription_id',
                'subtotal_amount',
                'discount_percent',
                'discount_reason',
                'total_amount',
                'rejection_reason',
                'placed_by',
            ]);
        });
    }
};
