<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AcceptanceLetter extends Model
{
    use HasFactory;

    protected $table = 'acceptance_letters';

    protected $fillable = [
        'pendaftaran_id',
        'nomor_surat',
        'file_path',
        'signatory_name',
        'signatory_title',
        'generated_at',
    ];

    protected function casts(): array
    {
        return [
            'generated_at' => 'datetime',
        ];
    }

    // ── Relationships ───────────────────────────────────────

    public function pendaftaran()
    {
        return $this->belongsTo(Pendaftaran::class);
    }

    // ── Helpers ─────────────────────────────────────────────

    public static function generateLetterNumber(): string
    {
        $year = date('Y');
        $month = date('m');
        $count = self::whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->count() + 1;

        return sprintf('%03d/DISKOMINFO/PKL/%s/%s', $count, self::toRomanMonth((int) $month), $year);
    }

    private static function toRomanMonth(int $month): string
    {
        $romans = [
            1 => 'I', 2 => 'II', 3 => 'III', 4 => 'IV',
            5 => 'V', 6 => 'VI', 7 => 'VII', 8 => 'VIII',
            9 => 'IX', 10 => 'X', 11 => 'XI', 12 => 'XII',
        ];

        return $romans[$month] ?? (string) $month;
    }
}
