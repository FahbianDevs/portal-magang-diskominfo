<?php

namespace App\Repositories;

use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class UserRepository
{
    public function __construct(
        protected User $model
    ) {}

    /*
    |--------------------------------------------------------------------------
    | FIND BY ID
    |--------------------------------------------------------------------------
    */

    public function findById(int $id): ?User
    {
        return $this->model
            ->with('profile')
            ->find($id);
    }

    /*
    |--------------------------------------------------------------------------
    | FIND BY EMAIL
    |--------------------------------------------------------------------------
    |
    | Email dinormalisasi menjadi lowercase.
    |
    | Ini penting terutama untuk PostgreSQL karena:
    |
    | USER@GMAIL.COM
    |
    | dan
    |
    | user@gmail.com
    |
    | dapat dianggap berbeda pada comparison biasa.
    |
    */

    public function findByEmail(string $email): ?User
    {
        $email = strtolower(
            trim($email)
        );

        return $this->model
            ->with('profile')
            ->whereRaw(
                'LOWER(email) = ?',
                [$email]
            )
            ->first();
    }

    /*
    |--------------------------------------------------------------------------
    | CREATE
    |--------------------------------------------------------------------------
    */

    public function create(array $data): User
    {
        /*
         * Normalisasi email sebelum disimpan.
         */
        if (
            isset($data['email']) &&
            is_string($data['email'])
        ) {
            $data['email'] = strtolower(
                trim($data['email'])
            );
        }

        return $this->model->create(
            $data
        );
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE
    |--------------------------------------------------------------------------
    */

    public function update(
        User $user,
        array $data
    ): User {
        /*
         * Normalisasi email jika email ikut diubah.
         */
        if (
            isset($data['email']) &&
            is_string($data['email'])
        ) {
            $data['email'] = strtolower(
                trim($data['email'])
            );
        }

        $user->update(
            $data
        );

        return $user
            ->fresh()
            ->load('profile');
    }

    /*
    |--------------------------------------------------------------------------
    | DELETE
    |--------------------------------------------------------------------------
    */

    public function delete(User $user): bool
    {
        return (bool) $user->delete();
    }

    /*
    |--------------------------------------------------------------------------
    | PAGINATION
    |--------------------------------------------------------------------------
    */

    public function paginate(
        int $perPage = 15,
        array $filters = []
    ): LengthAwarePaginator {
        /*
         * Batasi jumlah data per halaman.
         */
        $perPage = max(
            1,
            min(
                $perPage,
                100
            )
        );

        $query = $this->model
            ->with('profile');

        /*
         * Filter role
         */
        if (
            isset($filters['role']) &&
            $filters['role'] !== ''
        ) {
            $query->where(
                'role',
                $filters['role']
            );
        }

        /*
         * Search
         */
        if (
            isset($filters['search']) &&
            trim((string) $filters['search']) !== ''
        ) {
            $search = trim(
                (string) $filters['search']
            );

            /*
             * PostgreSQL mendukung ILIKE untuk pencarian
             * case-insensitive.
             */
            $query->where(
                function ($q) use ($search) {

                    $q->where(
                        'email',
                        'ILIKE',
                        "%{$search}%"
                    )
                        ->orWhereHas(
                            'profile',
                            function ($profileQuery) use ($search) {

                                $profileQuery
                                    ->where(
                                        'nama_lengkap',
                                        'ILIKE',
                                        "%{$search}%"
                                    )
                                    ->orWhere(
                                        'institusi',
                                        'ILIKE',
                                        "%{$search}%"
                                    )
                                    ->orWhere(
                                        'nik_nisn_nim',
                                        'ILIKE',
                                        "%{$search}%"
                                    );
                            }
                        );
                }
            );
        }

        /*
         * Filter verifikasi email
         */
        if (
            array_key_exists(
                'verified',
                $filters
            )
        ) {
            $verified = filter_var(
                $filters['verified'],
                FILTER_VALIDATE_BOOLEAN,
                FILTER_NULL_ON_FAILURE
            );

            if ($verified === true) {
                $query->whereNotNull(
                    'email_verified_at'
                );
            }

            if ($verified === false) {
                $query->whereNull(
                    'email_verified_at'
                );
            }
        }

        return $query
            ->orderByDesc('created_at')
            ->paginate($perPage);
    }

    /*
    |--------------------------------------------------------------------------
    | GET ADMINS
    |--------------------------------------------------------------------------
    */

    public function getAdmins(): Collection
    {
        return $this->model
            ->admin()
            ->with('profile')
            ->get();
    }

    /*
    |--------------------------------------------------------------------------
    | COUNT BY ROLE
    |--------------------------------------------------------------------------
    */

    public function countByRole(
        string $role
    ): int {
        return $this->model
            ->where(
                'role',
                $role
            )
            ->count();
    }
}
