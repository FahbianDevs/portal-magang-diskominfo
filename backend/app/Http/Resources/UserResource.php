<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'email' => $this->email,
            'role' => $this->role,
            'email_verified_at' => $this->email_verified_at?->toISOString(),
            'profile' => $this->whenLoaded('profile', function () {
                return [
                    'nama_lengkap' => $this->profile->nama_lengkap,
                    'nik_nisn_nim' => $this->profile->nik_nisn_nim,
                    'institusi' => $this->profile->institusi,
                    'jurusan' => $this->profile->jurusan,
                    'alamat' => $this->profile->alamat,
                    'no_whatsapp' => $this->profile->no_whatsapp,
                    'foto_profil' => $this->profile->foto_profil ? url('storage/'.$this->profile->foto_profil) : null,
                ];
            }),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
