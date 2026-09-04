<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('profil_pemohon', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->onDelete('cascade');
            $table->string('nik_nisn_nim')->nullable();
            $table->string('nama_lengkap');
            $table->string('institusi');
            $table->string('jurusan');
            $table->text('alamat')->nullable();
            $table->string('no_whatsapp');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('profil_pemohon');
    }
};
