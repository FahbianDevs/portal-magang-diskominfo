<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pendaftaran', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('bidang_id')->constrained('bidang')->onDelete('restrict');
            $table->string('nomor_registrasi')->unique();
            $table->date('tgl_mulai');
            $table->date('tgl_selesai');
            $table->enum('status', [
                'draft',
                'menunggu_verifikasi',
                'revisi',
                'diterima',
                'ditolak',
                'dibatalkan',
            ])->default('draft');
            $table->text('catatan_admin')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index('bidang_id');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pendaftaran');
    }
};
