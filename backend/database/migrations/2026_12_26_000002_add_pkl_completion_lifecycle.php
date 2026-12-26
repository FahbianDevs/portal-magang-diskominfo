<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $statuses = [
            'draft',
            'menunggu_verifikasi',
            'revisi',
            'diterima',
            'ditolak',
            'dibatalkan',
            'selesai',
        ];

        if (DB::connection()->getDriverName() === 'pgsql') {
            $this->updatePostgresStatusConstraint($statuses);
        } else {
            Schema::table('pendaftaran', function (Blueprint $table) use ($statuses) {
                $table->enum('status', $statuses)->default('draft')->change();
            });
        }

        Schema::table('pendaftaran', function (Blueprint $table) {
            $table->timestamp('completed_at')->nullable();
            $table->string('completion_automation_policy')->nullable();
        });

        Schema::create('completion_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pendaftaran_id')->constrained('pendaftaran')->cascadeOnDelete();
            $table->foreignId('requested_by')->constrained('users')->cascadeOnDelete();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('status', [
                'menunggu_verifikasi',
                'disetujui',
                'ditolak',
                'otomatis_selesai',
            ])->default('menunggu_verifikasi');
            $table->string('report_path');
            $table->string('report_original_name');
            $table->string('report_mime_type', 100);
            $table->unsignedBigInteger('report_file_size');
            $table->text('request_note')->nullable();
            $table->text('review_note')->nullable();
            $table->timestamp('requested_at');
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
            $table->index(['pendaftaran_id', 'status']);
        });

        Schema::create('completion_certificates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pendaftaran_id')->unique()->constrained('pendaftaran')->cascadeOnDelete();
            $table->foreignId('generated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('recipient_scope', ['leader', 'all']);
            $table->string('signatory_name');
            $table->string('signatory_title');
            $table->string('file_path');
            $table->timestamp('generated_at');
            $table->timestamps();
        });

        Schema::create('completion_automation_settings', function (Blueprint $table) {
            $table->unsignedTinyInteger('id')->primary();
            $table->string('policy');
            $table->timestamps();
        });

        DB::table('completion_automation_settings')->insert([
            'id' => 1,
            'policy' => 'no_auto_with_pending_review',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('completion_certificates');
        Schema::dropIfExists('completion_requests');
        Schema::dropIfExists('completion_automation_settings');

        DB::table('pendaftaran')
            ->where('status', 'selesai')
            ->update([
                'status' => 'diterima',
                'completed_at' => null,
            ]);

        Schema::table('pendaftaran', function (Blueprint $table) {
            $table->dropColumn([
                'completed_at',
                'completion_automation_policy',
            ]);
        });

        $statuses = [
            'draft',
            'menunggu_verifikasi',
            'revisi',
            'diterima',
            'ditolak',
            'dibatalkan',
        ];

        if (DB::connection()->getDriverName() === 'pgsql') {
            $this->updatePostgresStatusConstraint($statuses);
        } else {
            Schema::table('pendaftaran', function (Blueprint $table) use ($statuses) {
                $table->enum('status', $statuses)->default('draft')->change();
            });
        }
    }

    private function updatePostgresStatusConstraint(array $statuses): void
    {
        $values = implode(', ', array_map(
            fn (string $status) => DB::connection()->getPdo()->quote($status),
            $statuses
        ));

        DB::statement('ALTER TABLE pendaftaran DROP CONSTRAINT IF EXISTS pendaftaran_status_check');
        DB::statement("ALTER TABLE pendaftaran ADD CONSTRAINT pendaftaran_status_check CHECK (status IN ({$values}))");
    }
};
