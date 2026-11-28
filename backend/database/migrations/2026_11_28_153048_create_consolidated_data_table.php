<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('consolidated_data', function (Blueprint $table) {
            $table->id();

            $table->foreignUuid('project_uuid')
                ->unique()
                ->constrained('project', 'uuid')
                ->cascadeOnDelete();

            $table->json('final_data');
            $table->json('conflicts');
            $table->json('token_usage')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consolidated_data');
    }
};