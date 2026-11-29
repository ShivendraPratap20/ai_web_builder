<?php

use App\Enums\ProjectStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('project', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();

            $table->string('userName', 30);
            $table->string('userEmail', 254);

            $table->string('business_name', 100);
            $table->string('owner_name', 100);
            $table->string('target_audience', 100)->nullable();
            $table->string('email', 254);
            $table->string('contact_number', 15);
            $table->string('whatsapp_number', 15)->nullable();
            $table->boolean('same_as_contact')->default(false);
            $table->string('address_street')->nullable();
            $table->string('address_city')->nullable();
            $table->string('address_state')->nullable();
            $table->string('address_country')->nullable();
            $table->string('address_postal_code', 20)->nullable();
            $table->string('instagram_url', 2048)->nullable();
            $table->string('facebook_url', 2048)->nullable();
            $table->string('youtube_url', 2048)->nullable();

            $table->string('website_type', 50);
            $table->string('custom_website_type')->nullable();
            $table->text('website_description');
            $table->string('reference_website', 2048)->nullable();

            $table->json('pages');

            $table->string('brand_logo_url', 2048)->nullable();
            $table->json('brand_logo_meta')->nullable();
            $table->json('assets')->nullable();
            $table->text('files_info')->nullable();

            $table->string('visual_style', 30);
            $table->string('design_system', 30)->nullable();
            $table->string('primary_color', 7)->nullable();
            $table->string('secondary_color', 7)->nullable();
            $table->string('font_preference')->nullable();
            $table->json('reference_websites')->nullable();

            $table->enum('project_status', array_column(ProjectStatus::cases(), 'value'))
                  ->default(ProjectStatus::DRAFTED->value);
            $table->string('status', 20)->default('received');
            $table->timestamps();

            $table->index(['userEmail', 'userName']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project');
    }
};