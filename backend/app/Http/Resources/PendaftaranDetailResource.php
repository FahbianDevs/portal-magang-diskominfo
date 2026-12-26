<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class PendaftaranDetailResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'nomor_registrasi' => $this->nomor_registrasi,
            'user' => $this->whenLoaded('user', fn () => new UserResource($this->user)),
            'bidang' => $this->whenLoaded('bidang', fn () => new BidangResource($this->bidang)),
            'tgl_mulai' => $this->tgl_mulai?->format('Y-m-d'),
            'tgl_selesai' => $this->tgl_selesai?->format('Y-m-d'),
            'status' => $this->status,
            'status_label' => $this->status_label,
            'catatan_admin' => $this->catatan_admin,
            'completed_at' => $this->completed_at?->toISOString(),
            'completion_automation_policy' => $this->completion_automation_policy,
            'completion_request' => $this->whenLoaded('latestCompletionRequest', fn () => $this->latestCompletionRequest ? [
                'id' => $this->latestCompletionRequest->id,
                'status' => $this->latestCompletionRequest->status,
                'report_original_name' => $this->latestCompletionRequest->report_original_name,
                'report_file_size' => $this->latestCompletionRequest->report_file_size,
                'request_note' => $this->latestCompletionRequest->request_note,
                'review_note' => $this->latestCompletionRequest->review_note,
                'requested_at' => $this->latestCompletionRequest->requested_at?->toISOString(),
                'reviewed_at' => $this->latestCompletionRequest->reviewed_at?->toISOString(),
            ] : null),
            'completion_certificate' => $this->whenLoaded('completionCertificate', fn () => $this->completionCertificate ? [
                'id' => $this->completionCertificate->id,
                'recipient_scope' => $this->completionCertificate->recipient_scope,
                'signatory_name' => $this->completionCertificate->signatory_name,
                'signatory_title' => $this->completionCertificate->signatory_title,
                'generated_at' => $this->completionCertificate->generated_at?->toISOString(),
            ] : null),
            'registration_type' => $this->registration_type ?? 'individual',
            'group_name' => $this->group_name,
            'members_count' => $this->relationLoaded('members') ? $this->members->count() : 1,
            'members' => $this->whenLoaded('members', fn () => $this->members->map(fn ($m) => [
                'id' => $m->id,
                'name' => $m->name,
                'nim' => $m->nim,
                'email' => $m->email,
                'phone' => $m->phone,
                'study_program' => $m->study_program,
                'role' => $m->role,
            ])
            ),
            'acceptance_letter' => $this->whenLoaded('acceptanceLetter', fn () => $this->acceptanceLetter ? [
                'id' => $this->acceptanceLetter->id,
                'nomor_surat' => $this->acceptanceLetter->nomor_surat,
                'signatory_name' => $this->acceptanceLetter->signatory_name,
                'signatory_title' => $this->acceptanceLetter->signatory_title,
                'file_path' => $this->acceptanceLetter->file_path,
                'generated_at' => $this->acceptanceLetter->generated_at?->toISOString(),
            ] : null),
            'documents' => $this->whenLoaded('documents', fn () => $this->documents->map(fn ($doc) => [
                'id' => $doc->id,
                'tipe_dokumen' => $doc->tipe_dokumen,
                'tipe_label' => $doc->type_label,
                'original_name' => $doc->original_name,
                'file_size' => $doc->file_size_formatted,
                'mime_type' => $doc->mime_type,
            ])
            ),
            'riwayat' => $this->whenLoaded('riwayat', fn () => $this->riwayat->map(fn ($r) => [
                'id' => $r->id,
                'status_sebelumnya' => $r->status_sebelumnya,
                'status_baru' => $r->status_baru,
                'catatan' => $r->catatan,
                'changed_by' => $r->changedByUser?->email,
                'changed_at' => $r->changed_at?->toISOString(),
            ])
            ),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
