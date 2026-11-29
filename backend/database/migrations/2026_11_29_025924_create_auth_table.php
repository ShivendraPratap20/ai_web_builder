<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('auth_table', function (Blueprint $table) {
            $table->uuid('table_uuid')->primary();
            $table->string('userName', 30)->index();
            $table->string('token', 512)->unique();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('auth_table');
    }
};