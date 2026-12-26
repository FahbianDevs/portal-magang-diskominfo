<?php

namespace Database\Seeders;

use App\Models\Bidang;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(LandingPageSeeder::class);

        // Create admin user
        User::create([
            'email' => 'admin@diskominfo.go.id',
            'password' => bcrypt('password123'),
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        // Create demo applicant
        $user = User::create([
            'email' => 'pemohon@example.com',
            'password' => bcrypt('password123'),
            'role' => 'user',
            'email_verified_at' => now(),
        ]);

        $user->profile()->create([
            'nik_nisn_nim' => '102022330310',
            'nama_lengkap' => 'Ghifari Derriel Aryasatya',
            'institusi' => 'Universitas Muhammadiyah Malang',
            'jurusan' => 'Sistem Informasi',
            'alamat' => 'Malang, Jawa Timur',
            'no_whatsapp' => '081234567890',
        ]);

        // Seed divisions
        $divisions = [
            [
                'nama_bidang' => 'Bidang Aptika',
                'deskripsi' => 'Berfokus pada pengembangan, pengelolaan, dan pemeliharaan aplikasi serta sistem informasi informatika.',
                'kuota_maksimal' => 10,
                'sisa_kuota' => 8,
                'is_active' => true,
            ],
            [
                'nama_bidang' => 'Bidang Persandian',
                'deskripsi' => 'Berfokus pada perlindungan data dan keamanan siber serta pengelolaan persandian pemerintah.',
                'kuota_maksimal' => 10,
                'sisa_kuota' => 5,
                'is_active' => true,
            ],
            [
                'nama_bidang' => 'Bidang Keuangan (Sekertariat)',
                'deskripsi' => 'Mengelola administrasi keuangan, anggaran, serta dukungan kesekretariatan dinas.',
                'kuota_maksimal' => 10,
                'sisa_kuota' => 7,
                'is_active' => true,
            ],
            [
                'nama_bidang' => 'Bidang Informasi Komunikasi Publik',
                'deskripsi' => 'Mengelola penyebarluasan informasi kepada masyarakat melalui berbagai media komunikasi publik.',
                'kuota_maksimal' => 10,
                'sisa_kuota' => 6,
                'is_active' => true,
            ],
            [
                'nama_bidang' => 'Umum Ketataklaksanaan dan Kepegawaian',
                'deskripsi' => 'Menangani tata kelola umum, administrasi perkantoran, dan manajemen kepegawaian Diskominfo.',
                'kuota_maksimal' => 10,
                'sisa_kuota' => 9,
                'is_active' => true,
            ],
        ];

        foreach ($divisions as $division) {
            Bidang::create($division);
        }
    }
}
