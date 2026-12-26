<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'bidang_id' => 'required|exists:bidang,id',
            'tgl_mulai' => 'required|date',
            'tgl_selesai' => 'required|date|after_or_equal:tgl_mulai',
            'cv' => 'nullable|file|max:5120|mimes:pdf,jpg,jpeg,png',
            'recommendation_letter' => 'nullable|file|max:5120|mimes:pdf,jpg,jpeg,png',
            'nama_lengkap' => 'nullable|string|max:255',
            'no_telephone' => 'nullable|string|max:50',
            'no_whatsapp' => 'nullable|string|max:50',
            'asal_instansi' => 'nullable|string|max:255',
            'institusi' => 'nullable|string|max:255',
            'jurusan' => 'nullable|string|max:255',
            'nik_nisn_nim' => 'nullable|string|max:100',
            'alamat' => 'nullable|string',
            'registration_type' => 'nullable|in:individual,group',
            'group_name' => 'required_if:registration_type,group|nullable|string|max:255',
            'members' => 'required_if:registration_type,group|nullable|array|max:6',
            'members.*.name' => 'required_with:members|string|max:255',
            'members.*.nim' => 'required_with:members|string|max:100',
            'members.*.email' => 'nullable|email|max:255',
            'members.*.phone' => 'nullable|string|max:50',
            'members.*.study_program' => 'nullable|string|max:255',
        ];
    }

    public function messages(): array
    {
        return [
            'bidang_id.required' => 'Bidang wajib dipilih.',
            'bidang_id.exists' => 'Bidang tidak valid.',
            'tgl_mulai.required' => 'Tanggal mulai wajib diisi.',
            'tgl_mulai.date' => 'Format tanggal mulai tidak valid.',
            'tgl_selesai.required' => 'Tanggal selesai wajib diisi.',
            'tgl_selesai.after_or_equal' => 'Tanggal selesai harus setelah atau sama dengan tanggal mulai.',
            'cv.max' => 'Ukuran CV maksimal 5 MB.',
            'cv.mimes' => 'CV harus berformat PDF, JPG, atau PNG.',
            'recommendation_letter.max' => 'Ukuran surat rekomendasi maksimal 5 MB.',
            'group_name.required_if' => 'Nama kelompok wajib diisi jika memilih pendaftaran kelompok.',
            'members.required_if' => 'Daftar anggota wajib diisi untuk pendaftaran kelompok.',
            'members.max' => 'Jumlah maksimal anggota kelompok adalah 6 orang (termasuk ketua).',
            'members.*.name.required_with' => 'Nama anggota kelompok wajib diisi.',
            'members.*.nim.required_with' => 'NIM anggota kelompok wajib diisi.',
        ];
    }
}
