<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProfilPemohon extends Model
{
    use HasFactory;

    protected $table = 'profil_pemohon';

    protected $fillable = [
        'user_id',
        'nik_nisn_nim',
        'nama_lengkap',
        'institusi',
        'jurusan',
        'alamat',
        'no_whatsapp',
        'foto_profil',
    ];

    // ── Relationships ───────────────────────────────────────

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
