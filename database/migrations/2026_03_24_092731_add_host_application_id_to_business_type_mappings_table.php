<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('business_type_mappings', function (Blueprint $table) {
            $table->foreignId('host_application_id')->nullable()
                  ->after('id') // optional
                  ->constrained() // assumes `host_applications` table exists
                  ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('business_type_mappings', function (Blueprint $table) {
            $table->dropForeign(['host_application_id']);
            $table->dropColumn('host_application_id');
        });
    }
};