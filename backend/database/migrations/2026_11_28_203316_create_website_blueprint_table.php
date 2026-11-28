
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_blueprint', function (Blueprint $table) {
            $table->id();

            $table->uuid('project_uuid')->unique();

            $table->json('blueprint');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('website_blueprint');
    }
};
