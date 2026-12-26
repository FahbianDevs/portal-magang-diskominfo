<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pendaftaran extends Model
{
    use HasFactory;

    protected $table = 'pendaftaran';

    protected $fillable = [
        'user_id',
        'bidang_id',
        'nomor_registrasi',
        'tgl_mulai',
        'tgl_selesai',
        'status',
        'catatan_admin',
        'registration_type',
        'group_name',
        'completed_at',
        'completion_automation_policy',
    ];

    protected function casts(): array
    {
        return [
            'tgl_mulai' => 'date',
            'tgl_selesai' => 'date',
            'completed_at' => 'datetime',
        ];
    }

    const STATUS_DRAFT = 'draft';

    const STATUS_MENUNGGU = 'menunggu_verifikasi';

    const STATUS_REVISI = 'revisi';

    const STATUS_DITERIMA = 'diterima';

    const STATUS_DITOLAK = 'ditolak';

    const STATUS_DIBATALKAN = 'dibatalkan';

    const STATUS_SELESAI = 'selesai';

    const STATUSES = [
        self::STATUS_DRAFT,
        self::STATUS_MENUNGGU,
        self::STATUS_REVISI,
        self::STATUS_DITERIMA,
        self::STATUS_DITOLAK,
        self::STATUS_DIBATALKAN,
        self::STATUS_SELESAI,
    ];

    // ── Relationships ───────────────────────────────────────

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function bidang()
    {
        return $this->belongsTo(Bidang::class);
    }

    public function documents()
    {
        return $this->hasMany(ApplicationDocument::class, 'pendaftaran_id');
    }

    public function riwayat()
    {
        return $this->hasMany(PendaftaranRiwayat::class, 'pendaftaran_id')->orderBy('changed_at', 'desc');
    }

    public function members()
    {
        return $this->hasMany(RegistrationMember::class, 'pendaftaran_id');
    }

    public function acceptanceLetter()
    {
        return $this->hasOne(AcceptanceLetter::class, 'pendaftaran_id');
    }

    public function progressDocs()
    {
        return $this->hasMany(ProgressDocumentation::class, 'pendaftaran_id')->orderBy('activity_date', 'desc');
    }

    public function completionRequests()
    {
        return $this->hasMany(CompletionRequest::class, 'pendaftaran_id')->latest('requested_at');
    }

    public function latestCompletionRequest()
    {
        return $this->hasOne(CompletionRequest::class, 'pendaftaran_id')->latestOfMany('requested_at');
    }

    public function completionCertificate()
    {
        return $this->hasOne(CompletionCertificate::class, 'pendaftaran_id');
    }

    // ── Scopes ──────────────────────────────────────────────

    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_MENUNGGU);
    }

    public function scopeAccepted($query)
    {
        return $query->where('status', self::STATUS_DITERIMA);
    }

    public function scopeRejected($query)
    {
        return $query->where('status', self::STATUS_DITOLAK);
    }

    public function scopeForUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }

    // ── Helpers ─────────────────────────────────────────────

    public static function generateRegistrationNumber(): string
    {
        $prefix = 'PKL';
        $year = date('Y');
        $month = date('m');
        $count = self::whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->count() + 1;

        return sprintf('%s-%s%s-%04d', $prefix, $year, $month, $count);
    }

    public function isGroup(): bool
    {
        return $this->registration_type === 'group';
    }

    public function isIndividual(): bool
    {
        return $this->registration_type === 'individual';
    }

    public function getMembersCountAttribute(): int
    {
        return $this->members()->count();
    }

    public function getStatusLabelAttribute(): string
    {
        return match ($this->status) {
            self::STATUS_DRAFT => 'Draft',
            self::STATUS_MENUNGGU => 'Menunggu Verifikasi',
            self::STATUS_REVISI => 'Revisi',
            self::STATUS_DITERIMA => 'Diterima',
            self::STATUS_DITOLAK => 'Ditolak',
            self::STATUS_DIBATALKAN => 'Dibatalkan',
            self::STATUS_SELESAI => 'Selesai PKL',
            default => $this->status,
        };
    }
}
