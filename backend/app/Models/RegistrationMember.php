<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RegistrationMember extends Model
{
    use HasFactory;

    protected $table = 'registration_members';

    protected $fillable = [
        'pendaftaran_id',
        'name',
        'nim',
        'email',
        'phone',
        'study_program',
        'role',
    ];

    const ROLE_LEADER = 'leader';

    const ROLE_MEMBER = 'member';

    // ── Relationships ───────────────────────────────────────

    public function pendaftaran()
    {
        return $this->belongsTo(Pendaftaran::class);
    }

    // ── Helpers ─────────────────────────────────────────────

    public function isLeader(): bool
    {
        return $this->role === self::ROLE_LEADER;
    }
}
