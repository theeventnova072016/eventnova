<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'urgent_delivery')) {
                $table->boolean('urgent_delivery')->default(false);
            }
            if (! Schema::hasColumn('orders', 'urgent_fee')) {
                $table->unsignedInteger('urgent_fee')->default(0);
            }
            if (! Schema::hasColumn('orders', 'receipt_path')) {
                $table->string('receipt_path')->nullable();
            }
            if (! Schema::hasColumn('orders', 'receipt_original_name')) {
                $table->string('receipt_original_name')->nullable();
            }
            if (! Schema::hasColumn('orders', 'receipt_mime_type')) {
                $table->string('receipt_mime_type')->nullable();
            }
            if (! Schema::hasColumn('orders', 'receipt_size')) {
                $table->unsignedBigInteger('receipt_size')->nullable();
            }
            if (! Schema::hasColumn('orders', 'customer_phone_country_code')) {
                $table->string('customer_phone_country_code', 8)->nullable();
            }
            if (! Schema::hasColumn('orders', 'guest_phone')) {
                $table->string('guest_phone', 32)->nullable();
            }
            if (! Schema::hasColumn('orders', 'guest_phone_country_code')) {
                $table->string('guest_phone_country_code', 8)->nullable();
            }
        });
    }

    public function down(): void
    {
        $columns = array_values(array_filter(
            [
                'urgent_delivery',
                'urgent_fee',
                'receipt_path',
                'receipt_original_name',
                'receipt_mime_type',
                'receipt_size',
                'customer_phone_country_code',
                'guest_phone',
                'guest_phone_country_code',
            ],
            fn (string $column) => Schema::hasColumn('orders', $column),
        ));

        if ($columns !== []) {
            Schema::table('orders', function (Blueprint $table) use ($columns) {
                $table->dropColumn($columns);
            });
        }
    }
};
