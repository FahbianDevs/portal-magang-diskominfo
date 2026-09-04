<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('application_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pendaftaran_id')->constrained('pendaftaran')->onDelete('cascade');
            $table->enum('tipe_dokumen', ['cv', 'motivation_letter', 'recommendation_letter']);
            $table->string('file_path');
            $table->string('original_name');
            $table->unsignedBigInteger('file_size');
            $table->string('mime_type');
            $table->timestamps();

            $table->unique(['pendaftaran_id', 'tipe_dokumen']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('application_documents');
    }
};
