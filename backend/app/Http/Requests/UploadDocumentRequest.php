<?php

namespace App\Http\Requests;

use App\Models\Pendaftaran;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Http\FormRequest;

class UploadDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $pendaftaranId = (int) $this->input('pendaftaran_id');

        if (! $user || ! $pendaftaranId) {
            return false;
        }

        $pendaftaran = Pendaftaran::find($pendaftaranId);

        return $pendaftaran && (
            $user->isAdmin()
            || $pendaftaran->user_id === $user->id
        );
    }

    public function rules(): array
    {
        return [
            'pendaftaran_id' => 'required|exists:pendaftaran,id',
            'tipe_dokumen' => 'required|in:cv,motivation_letter,recommendation_letter',
            'file' => 'required|file|max:5120|mimes:pdf,jpg,jpeg,png',
        ];
    }

    protected function failedAuthorization()
    {
        throw new AuthorizationException('Akses ditolak.');
    }
}
