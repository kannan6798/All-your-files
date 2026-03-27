<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('sub_procedures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('procedure_id')->constrained()->onDelete('cascade');
            $table->text('description');
            $table->json('done_by')->nullable();      // { member_id, status }
            $table->json('checked_by')->nullable();   // { member_id, status }
            $table->json('files')->nullable();        // array of uploaded files
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sub_procedures');
    }
};