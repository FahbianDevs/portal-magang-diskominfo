<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('acceptance_letters', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pendaftaran_id')->constrained('pendaftaran')->onDelete('cascade');
            $table->string('nomor_surat', 100)->unique();
            $table->string('file_path', 500)->nullable();
            $table->string('signatory_name', 255)->nullable();
            $table->string('signatory_title', 255)->nullable();
            $table->timestamp('generated_at')->nullable();
            $table->timestamps();

            $table->unique('pendaftaran_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('acceptance_letters');
    }
};
