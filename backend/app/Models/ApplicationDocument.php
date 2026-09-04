<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ApplicationDocument extends Model
{
    use HasFactory;

    protected $table = 'application_documents';

    protected $fillable = [
        'pendaftaran_id',
        'tipe_dokumen',
        'file_path',
        'original_name',
        'file_size',
        'mime_type',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
        ];
    }

    const TYPE_CV = 'cv';
    const TYPE_MOTIVATION = 'motivation_letter';
    const TYPE_RECOMMENDATION = 'recommendation_letter';

    const TYPES = [
        self::TYPE_CV,
        self::TYPE_MOTIVATION,
        self::TYPE_RECOMMENDATION,
    ];

    // ── Relationships ───────────────────────────────────────

    public function pendaftaran()
    {
        return $this->belongsTo(Pendaftaran::class);
    }

    // ── Helpers ─────────────────────────────────────────────

    public function getTypeLabelAttribute(): string
    {
        return match ($this->tipe_dokumen) {
            self::TYPE_CV => 'CV',
            self::TYPE_MOTIVATION => 'Surat Motivasi',
            self::TYPE_RECOMMENDATION => 'Surat Rekomendasi',
            default => $this->tipe_dokumen,
        };
    }

    public function getFileSizeFormattedAttribute(): string
    {
        $bytes = $this->file_size;
        if ($bytes >= 1048576) {
            return round($bytes / 1048576, 2) . ' MB';
        }
        return round($bytes / 1024, 2) . ' KB';
    }
}
