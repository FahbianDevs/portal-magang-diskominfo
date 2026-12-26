<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PendaftaranRiwayat extends Model
{
    protected $table = 'pendaftaran_riwayat';

    public $timestamps = false;

    protected $fillable = [
        'pendaftaran_id',
        'status_sebelumnya',
        'status_baru',
        'catatan',
        'changed_by',
        'changed_at',
    ];

    protected function casts(): array
    {
        return [
            'changed_at' => 'datetime',
        ];
    }

    // ── Relationships ───────────────────────────────────────

    public function pendaftaran()
    {
        return $this->belongsTo(Pendaftaran::class);
    }

    public function changedByUser()
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
