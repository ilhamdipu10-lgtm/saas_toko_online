<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table): void {
            $table->renameColumn('snap_token', 'session_id');
        });

        Schema::table('payments', function (Blueprint $table): void {
            $table->string('provider')->default('ipaymu')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table): void {
            $table->renameColumn('session_id', 'snap_token');
        });

        Schema::table('payments', function (Blueprint $table): void {
            $table->string('provider')->default('midtrans')->change();
        });
    }
};
