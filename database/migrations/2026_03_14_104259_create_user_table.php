<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('user', function (Blueprint $table) {
            $table->id();
            $table->string('user_id')->nullable(); // system-generated ID
            $table->string('name');
            $table->string('email')->unique();
            $table->string('phone');
            $table->string('firm_name');
            $table->string('business_type');
            $table->text('business_details')->nullable();
            $table->text('additional_info')->nullable();
            $table->string('password')->nullable(); // store hashed password
            $table->enum('status', ['Active', 'Inactive'])->default('Active');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user');
    }
};