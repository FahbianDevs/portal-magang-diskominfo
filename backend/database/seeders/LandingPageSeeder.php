<?php

namespace Database\Seeders;

use App\Models\LandingPageContent;
use Illuminate\Database\Seeder;

class LandingPageSeeder extends Seeder
{
    public function run(): void
    {
        $sections = [
            [
                'section_key' => 'hero_title',
                'section_type' => 'text',
                'content' => 'Program Magang & PKL Diskominfo',
                'sort_order' => 1,
            ],
            [
                'section_key' => 'hero_subtitle',
                'section_type' => 'text',
                'content' => 'Kembangkan keterampilan digital dan pengalaman profesional bersama Dinas Komunikasi dan Informatika.',
                'sort_order' => 2,
            ],
            [
                'section_key' => 'hero_image',
                'section_type' => 'image',
                'content' => '/assets/hero-bg.png',
                'sort_order' => 3,
            ],
            [
                'section_key' => 'about_title',
                'section_type' => 'text',
                'content' => 'Tentang Program Magang Diskominfo',
                'sort_order' => 4,
            ],
            [
                'section_key' => 'about_content',
                'section_type' => 'text',
                'content' => 'Dinas Komunikasi dan Informatika membuka kesempatan bagi mahasiswa dan siswa SMK untuk mengembangkan potensi melalui praktik kerja lapangan di lingkungan pemerintahan yang inovatif dan berteknologi tinggi.',
                'sort_order' => 5,
            ],
            [
                'section_key' => 'announcement_title',
                'section_type' => 'text',
                'content' => '',
                'sort_order' => 6,
            ],
            [
                'section_key' => 'announcement_content',
                'section_type' => 'text',
                'content' => '',
                'sort_order' => 7,
            ],
            [
                'section_key' => 'features',
                'section_type' => 'json',
                'content' => json_encode([
                    [
                        'title' => 'Pengalaman Profesional',
                        'description' => 'Belajar langsung dalam lingkungan kerja pemerintahan dan proyek digital.',
                    ],
                    [
                        'title' => 'Pembimbing Lapangan',
                        'description' => 'Didampingi oleh pegawai berpengalaman sesuai bidang magang.',
                    ],
                ]),
                'sort_order' => 8,
            ],
            [
                'section_key' => 'requirements_title',
                'section_type' => 'text',
                'content' => 'Persyaratan Umum PKL & Magang',
                'sort_order' => 5,
            ],
            [
                'section_key' => 'requirements_list',
                'section_type' => 'json',
                'content' => json_encode([
                    'Mahasiswa aktif D3/D4/S1 atau siswa SMK sederajat dari jurusan yang relevan.',
                    'Memiliki surat pengantar resmi dari perguruan tinggi atau sekolah.',
                    'Melampirkan Curriculum Vitae (CV) terbaru dan transkrip nilai/rapor.',
                    'Bersedia mematuhi jam kerja dan tata tertib di Dinas Komunikasi dan Informatika.',
                    'Dapat mengajukan pendaftaran secara Individu maupun Kelompok (maksimal 6 orang).',
                ]),
                'sort_order' => 6,
            ],
            [
                'section_key' => 'contact_email',
                'section_type' => 'text',
                'content' => 'diskominfo@pemerintah.go.id',
                'sort_order' => 7,
            ],
            [
                'section_key' => 'contact_phone',
                'section_type' => 'text',
                'content' => '(021) 1234567 / (021) 7654321',
                'sort_order' => 8,
            ],
            [
                'section_key' => 'contact_address',
                'section_type' => 'text',
                'content' => 'Jl. Perkantoran Pemerintah No. 1, Komplek Pusat Pemerintahan',
                'sort_order' => 9,
            ],
        ];

        foreach ($sections as $sec) {
            LandingPageContent::updateOrCreate(
                ['section_key' => $sec['section_key']],
                [
                    'section_type' => $sec['section_type'],
                    'content' => $sec['content'],
                    'sort_order' => $sec['sort_order'],
                    'is_active' => true,
                ]
            );
        }
    }
}
