<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('business_type_subcategory', function (Blueprint $table) {
    $table->id();
    $table->foreignId('business_type_mapping_id')->constrained()->onDelete('cascade');
    $table->foreignId('sub_category_id')->constrained()->onDelete('cascade');
    $table->timestamps();
});
    }

    public function down(): void {
        Schema::dropIfExists('business_type_subcategory');
    }
};
