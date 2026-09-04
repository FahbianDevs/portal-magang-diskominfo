<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('progress_documentations', function (Blueprint $table) {
            $table->string('status')->default('menunggu_verifikasi')->after('admin_comment');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('progress_documentations', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
};
