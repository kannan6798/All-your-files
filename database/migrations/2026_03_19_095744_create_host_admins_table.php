<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('host_admins', function (Blueprint $table) {
            $table->id();
            $table->string('email')->unique();
            $table->string('password');
            $table->string('application_id')->unique(); // each host admin manages one app
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('host_admins');
    }
};