<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('registration_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pendaftaran_id')->constrained('pendaftaran')->onDelete('cascade');
            $table->string('name', 255);
            $table->string('nim', 100);
            $table->string('email', 255)->nullable();
            $table->string('phone', 50)->nullable();
            $table->string('study_program', 255)->nullable();
            $table->enum('role', ['leader', 'member'])->default('member');
            $table->timestamps();

            $table->index('pendaftaran_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registration_members');
    }
};
