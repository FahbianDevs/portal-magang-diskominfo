<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BidangResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama_bidang' => $this->nama_bidang,
            'deskripsi' => $this->deskripsi,
            'kuota_maksimal' => (int) $this->kuota_maksimal,
            'sisa_kuota' => (int) $this->sisa_kuota,
            'terpakai' => (int) $this->used_quota,
            'peserta_terpakai' => (int) $this->used_quota,
            'persentase' => (float) $this->quota_percentage,
            'is_active' => (bool) $this->is_active,
            'is_available' => $this->isAvailable(),
            'pendaftaran_count' => $this->whenCounted('pendaftaran'),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
