<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;

class UploadDocumentRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'pendaftaran_id' => 'required|exists:pendaftaran,id',
            'tipe_dokumen' => 'required|in:cv,motivation_letter,recommendation_letter',
            'file' => 'required|file|max:5120|mimes:pdf,jpg,jpeg,png',
        ];
    }
}
