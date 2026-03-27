<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('team_members', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->enum('role', ['Staff', 'Senior', 'Team Leader']);
            $table->string('user_id');
            
            // Add foreign key column
            $table->foreignId('host_application_id')
                  ->constrained('host_applications') // references 'id' on host_applications table
                  ->onDelete('cascade'); // optional: cascade delete if parent is deleted

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('team_members');
    }
};