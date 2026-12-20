<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Guarded by hasColumn so the migration is safe on databases that
     * already carry some of these columns (e.g. an earlier schema).
     */
    public function up(): void
    {
        if (! Schema::hasColumn('tenants', 'owner_id')) {
            Schema::table('tenants', function (Blueprint $table): void {
                $table->foreignId('owner_id')->nullable()->after('id')->constrained('users')->nullOnDelete();
            });
        }

        if (! Schema::hasColumn('tenants', 'name')) {
            Schema::table('tenants', function (Blueprint $table): void {
                $table->string('name')->default('Toko Saya');
            });
        }

        if (! Schema::hasColumn('tenants', 'plan')) {
            Schema::table('tenants', function (Blueprint $table): void {
                $table->string('plan')->default('starter');
            });
        }

        if (! Schema::hasColumn('tenants', 'description')) {
            Schema::table('tenants', function (Blueprint $table): void {
                $table->text('description')->nullable();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tenants', function (Blueprint $table): void {
            if (Schema::hasColumn('tenants', 'owner_id')) {
                $table->dropConstrainedForeignId('owner_id');
            }
        });

        $columns = array_values(array_filter(
            ['name', 'plan', 'description'],
            fn (string $column): bool => Schema::hasColumn('tenants', $column)
        ));

        if ($columns !== []) {
            Schema::table('tenants', function (Blueprint $table) use ($columns): void {
                $table->dropColumn($columns);
            });
        }
    }
};
