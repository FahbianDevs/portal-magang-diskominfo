<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProgressDocumentation extends Model
{
    use HasFactory;

    protected $table = 'progress_documentations';

    protected $fillable = [
        'pendaftaran_id',
        'user_id',
        'title',
        'description',
        'activity_date',
        'file_path',
        'file_type',
        'original_name',
        'mime_type',
        'file_size',
        'admin_comment',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'activity_date' => 'date',
            'file_size' => 'integer',
        ];
    }

    // ── Relationships ───────────────────────────────────────

    public function pendaftaran()
    {
        return $this->belongsTo(Pendaftaran::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // ── Accessors ───────────────────────────────────────────

    public function getFileSizeFormattedAttribute(): string
    {
        $bytes = $this->file_size;
        if ($bytes >= 1048576) {
            return round($bytes / 1048576, 1) . ' MB';
        }
        if ($bytes >= 1024) {
            return round($bytes / 1024, 0) . ' KB';
        }
        return $bytes . ' B';
    }

    public function getFileUrlAttribute(): string
    {
        return asset('storage/' . $this->file_path);
    }

    public function isImage(): bool
    {
        return $this->file_type === 'image';
    }
}
