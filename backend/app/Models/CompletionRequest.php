<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CompletionRequest extends Model
{
    public const STATUS_PENDING = 'menunggu_verifikasi';

    public const STATUS_APPROVED = 'disetujui';

    public const STATUS_REJECTED = 'ditolak';

    public const STATUS_AUTOMATIC = 'otomatis_selesai';

    protected $fillable = [
        'pendaftaran_id',
        'requested_by',
        'reviewed_by',
        'status',
        'report_path',
        'report_original_name',
        'report_mime_type',
        'report_file_size',
        'request_note',
        'review_note',
        'requested_at',
        'reviewed_at',
    ];

    protected function casts(): array
    {
        return [
            'report_file_size' => 'integer',
            'requested_at' => 'datetime',
            'reviewed_at' => 'datetime',
        ];
    }

    public function pendaftaran(): BelongsTo
    {
        return $this->belongsTo(Pendaftaran::class, 'pendaftaran_id');
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
