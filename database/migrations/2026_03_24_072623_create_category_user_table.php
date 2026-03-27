<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
       Schema::create('category_user', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')
          ->constrained('user') // specify your singular table name
          ->cascadeOnDelete();
    $table->foreignId('category_id')
          ->constrained() // categories table is fine
          ->cascadeOnDelete();
   $table->foreignId('sub_category_id')    // ← add this
          ->nullable()
          ->constrained('sub_categories')
          ->cascadeOnDelete();
    $table->timestamps();
});
    }

    public function down(): void
    {
        Schema::dropIfExists('category_user');
    }
};