<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('host_applications', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Organization Name
            $table->unsignedBigInteger('admin_id');
            $table->string('admin_email')->unique();
            $table->enum('plan', ['Standard', 'Premium', 'Enterprise'])->default('Standard');
            $table->string('application_id')->unique();
            $table->string('api_key')->unique();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('host_applications');
    }
};