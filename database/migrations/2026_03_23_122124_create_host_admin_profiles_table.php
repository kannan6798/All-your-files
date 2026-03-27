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
        Schema::create('host_admin_profiles', function (Blueprint $table) {
             $table->id();
            $table->foreignId('host_admin_id')->constrained('host_applications')->onDelete('cascade');
            $table->string('name')->nullable();
            $table->string('mobile')->nullable();
            $table->string('profile_image')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('host_admin_profiles');
    }
};
