<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
       Schema::create('sub_category_user', function (Blueprint $table) {
    $table->id();
    $table->foreignId('user_id')
          ->constrained('user') // specify your singular table name
          ->cascadeOnDelete();
        $table->foreignId('sub_category_id')->constrained('sub_categories')->cascadeOnDelete(); // subcategory

    $table->timestamps();
});
    }
    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sub_category_user');
    }
};
