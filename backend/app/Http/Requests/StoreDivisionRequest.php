<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreDivisionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'nama_bidang' => 'required|string|max:255',
            'deskripsi' => 'nullable|string|max:1000',
            'kuota_maksimal' => 'required|integer|min:1',
            'is_active' => 'boolean',
        ];
    }
}
