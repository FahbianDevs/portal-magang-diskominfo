<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => 'nullable|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'nama_lengkap' => 'required|string|max:255',
            'nik_nisn_nim' => 'required_without:email|nullable|string|max:50|unique:profil_pemohon,nik_nisn_nim',
            'institusi' => 'nullable|string|max:255',
            'jurusan' => 'nullable|string|max:255',
            'alamat' => 'nullable|string|max:500',
            'no_whatsapp' => 'nullable|string|max:20',
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'Email sudah terdaftar.',
            'password.min' => 'Password minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
            'nama_lengkap.required' => 'Nama lengkap wajib diisi.',
            'nik_nisn_nim.required_without' => 'NIK / NISN / NIM wajib diisi jika mendaftar tanpa email.',
            'nik_nisn_nim.unique' => 'NIK / NISN / NIM ini sudah terdaftar. Silakan gunakan NIK lain atau masuk ke akun Anda.',
            'institusi.required' => 'Institusi wajib diisi.',
            'jurusan.required' => 'Jurusan wajib diisi.',
            'no_whatsapp.required' => 'Nomor WhatsApp wajib diisi.',
        ];
    }
}
