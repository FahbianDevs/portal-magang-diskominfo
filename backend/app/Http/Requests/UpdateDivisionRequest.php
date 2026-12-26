<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDivisionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isAdmin();
    }

    public function rules(): array
    {
        return [
            'nama_bidang' => 'sometimes|required|string|max:255',
            'deskripsi' => 'nullable|string|max:1000',
            'kuota_maksimal' => 'sometimes|required|integer|min:1',
            'is_active' => 'sometimes|boolean',
        ];
    }
}
