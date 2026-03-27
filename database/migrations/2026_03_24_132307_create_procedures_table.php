<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('procedures', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->integer('order')->default(1);
            $table->enum('status', ['pending','in-progress','completed','locked'])->default('pending');
            $table->boolean('locked')->default(false);
            $table->json('sign_off')->nullable(); // stores { staff, senior, teamLeader }

            // Add the host_application_id column
            $table->foreignId('host_application_id')
                  ->nullable()
                  ->constrained('host_applications')
                  ->onDelete('cascade');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('procedures');
    }
};