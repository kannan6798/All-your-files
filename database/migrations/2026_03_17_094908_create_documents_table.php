<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                  ->constrained('user') // explicitly reference singular table
                  ->cascadeOnDelete();
            $table->string('name');
            $table->string('type');
            $table->string('file');
            $table->string('path'); // storage path
            $table->string('size');
            $table->integer('year')->nullable();
            $table->string('category')->nullable();
            $table->enum('status', ['Pending', 'Verified', 'Rejected'])->default('Pending');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};