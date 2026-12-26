<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Bidang extends Model
{
    use HasFactory;

    protected $table = 'bidang';

    protected $fillable = [
        'nama_bidang',
        'deskripsi',
        'kuota_maksimal',
        'sisa_kuota',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'kuota_maksimal' => 'integer',
            'sisa_kuota' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    // ── Relationships ───────────────────────────────────────

    public function pendaftaran()
    {
        return $this->hasMany(Pendaftaran::class);
    }

    // ── Scopes ──────────────────────────────────────────────

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeAvailable($query)
    {
        return $query->where('is_active', true)->where('sisa_kuota', '>', 0);
    }

    // ── Helpers ─────────────────────────────────────────────

    public function isAvailable(): bool
    {
        return $this->is_active && $this->sisa_kuota > 0;
    }

    public function getUsedQuotaAttribute(): int
    {
        return $this->kuota_maksimal - $this->sisa_kuota;
    }

    public function getQuotaPercentageAttribute(): float
    {
        if ($this->kuota_maksimal === 0) {
            return 0;
        }

        return round(($this->getUsedQuotaAttribute() / $this->kuota_maksimal) * 100, 1);
    }
}
