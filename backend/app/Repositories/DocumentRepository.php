<?php

namespace App\Repositories;

use App\Models\ApplicationDocument;
use Illuminate\Database\Eloquent\Collection;

class DocumentRepository
{
    public function __construct(
        protected ApplicationDocument $model
    ) {}

    public function findById(int $id): ?ApplicationDocument
    {
        return $this->model->find($id);
    }

    public function findByPendaftaranAndType(int $pendaftaranId, string $type): ?ApplicationDocument
    {
        return $this->model->where('pendaftaran_id', $pendaftaranId)
            ->where('tipe_dokumen', $type)
            ->first();
    }

    public function getByPendaftaran(int $pendaftaranId): Collection
    {
        return $this->model->where('pendaftaran_id', $pendaftaranId)->get();
    }

    public function create(array $data): ApplicationDocument
    {
        return $this->model->create($data);
    }

    public function updateOrCreate(int $pendaftaranId, string $type, array $data): ApplicationDocument
    {
        return $this->model->updateOrCreate(
            [
                'pendaftaran_id' => $pendaftaranId,
                'tipe_dokumen' => $type,
            ],
            $data
        );
    }

    public function delete(ApplicationDocument $document): bool
    {
        return $document->delete();
    }

    public function deleteByPendaftaran(int $pendaftaranId): int
    {
        return $this->model->where('pendaftaran_id', $pendaftaranId)->delete();
    }
}
