<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pendaftaran', function (Blueprint $table) {
            $table->index(
                ['status', 'updated_at'],
                'pendaftaran_status_updated_at_index'
            );
            $table->index(
                ['status', 'created_at'],
                'pendaftaran_status_created_at_index'
            );
        });

        Schema::table('bidang', function (Blueprint $table) {
            $table->index(
                ['is_active', 'sisa_kuota'],
                'bidang_active_quota_index'
            );
        });
    }

    public function down(): void
    {
        Schema::table('pendaftaran', function (Blueprint $table) {
            $table->dropIndex('pendaftaran_status_updated_at_index');
            $table->dropIndex('pendaftaran_status_created_at_index');
        });

        Schema::table('bidang', function (Blueprint $table) {
            $table->dropIndex('bidang_active_quota_index');
        });
    }
};
