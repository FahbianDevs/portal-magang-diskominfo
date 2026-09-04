<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreApplicationRequest;
use App\Http\Requests\UpdateApplicationStatusRequest;
use App\Http\Resources\PendaftaranResource;
use App\Http\Resources\PendaftaranDetailResource;

use App\Models\Pendaftaran;
use App\Models\AcceptanceLetter;

use App\Repositories\PendaftaranRepository;

use App\Services\ApplicationService;
use App\Services\DocumentService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ApplicationController extends Controller
{
    public function __construct(
        protected ApplicationService $applicationService,
        protected PendaftaranRepository $pendaftaranRepository,
        protected DocumentService $documentService
    ) {}

    public function index(
        Request $request
    ): JsonResponse {
        $user = $request->user();

        /*
         * Applicant
         */
        if (!$user->isAdmin()) {
            $applications =
                $this->applicationService
                    ->getUserApplications(
                        $user->id
                    );

            return response()->json([
                'success' => true,

                'data' =>
                    PendaftaranResource::collection(
                        $applications
                    ),
            ]);
        }

        /*
         * Admin
         */
        $applications =
            $this->pendaftaranRepository
                ->paginate(
                    $request->integer(
                        'per_page',
                        15
                    ),

                    $request->only([
                        'status',
                        'bidang_id',
                        'search',
                        'sort_by',
                        'sort_dir',
                    ])
                );

        return response()->json([
            'success' => true,

            'data' =>
                PendaftaranResource::collection(
                    $applications
                ),

            'meta' => [
                'current_page' =>
                    $applications->currentPage(),

                'last_page' =>
                    $applications->lastPage(),

                'per_page' =>
                    $applications->perPage(),

                'total' =>
                    $applications->total(),
            ],
        ]);
    }

    public function store(
        StoreApplicationRequest $request
    ): JsonResponse {
        $pendaftaran =
            $this->applicationService
                ->submit(
                    $request->user(),
                    $request->validated()
                );

        foreach (
            [
                'cv',
                'recommendation_letter',
            ] as $type
        ) {
            if (
                $request->hasFile(
                    $type
                )
            ) {
                $this->documentService->upload(
                    $pendaftaran->id,
                    $type,
                    $request->file(
                        $type
                    )
                );
            }
        }

        $pendaftaran =
            $pendaftaran
                ->fresh()
                ->load([
                    'bidang',
                    'documents',
                    'riwayat',
                ]);

        return response()->json([
            'success' => true,

            'message' =>
                'Pendaftaran berhasil diajukan.',

            'data' =>
                new PendaftaranDetailResource(
                    $pendaftaran
                ),
        ], 201);
    }

    /*
    |--------------------------------------------------------------------------
    | SHOW
    |--------------------------------------------------------------------------
    */

    public function show(
        int $id,
        Request $request
    ): JsonResponse {
        $pendaftaran =
            $this->applicationService
                ->getDetail(
                    $id
                );

        if (!$pendaftaran) {
            return response()->json([
                'success' => false,

                'message' =>
                    'Pendaftaran tidak ditemukan.',
            ], 404);
        }

        $user = $request->user();

        /*
         * Applicant hanya boleh melihat
         * pengajuan miliknya sendiri.
         */
        if (
            $user->isApplicant() &&
            $pendaftaran->user_id !==
                $user->id
        ) {
            return response()->json([
                'success' => false,

                'message' =>
                    'Akses ditolak.',
            ], 403);
        }

        return response()->json([
            'success' => true,

            'data' =>
                new PendaftaranDetailResource(
                    $pendaftaran
                ),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE STATUS
    |--------------------------------------------------------------------------
    |
    | Admin memperbarui status pengajuan.
    |
    */

    public function updateStatus(
        UpdateApplicationStatusRequest $request,
        int $id
    ): JsonResponse {
        $pendaftaran =
            Pendaftaran::findOrFail(
                $id
            );

        $admin =
            $request->user();

        /*
         * Update tanggal PKL.
         */
        if (
            $request->filled(
                'tgl_mulai'
            ) &&
            $request->filled(
                'tgl_selesai'
            )
        ) {
            $pendaftaran =
                $this->applicationService
                    ->updateDates(
                        $pendaftaran,
                        $request->input(
                            'tgl_mulai'
                        ),
                        $request->input(
                            'tgl_selesai'
                        ),
                        $admin
                    );
        }

        $status =
            $request->validated(
                'status'
            );

        $catatan =
            $request->validated(
                'catatan'
            );

        /*
         * DITERIMA
         */
        if ($status === 'diterima') {
            $result =
                $this->applicationService
                    ->accept(
                        $pendaftaran,
                        $catatan,
                        $admin
                    );

            /*
             * Update penandatangan surat.
             */
            if (
                $request->filled(
                    'signatory_name'
                ) ||
                $request->filled(
                    'signatory_title'
                )
            ) {
                $letter =
                    AcceptanceLetter::where(
                        'pendaftaran_id',
                        $pendaftaran->id
                    )->first();

                if ($letter) {
                    $letter->update([
                        'signatory_name' =>
                            $request->input(
                                'signatory_name',
                                $letter->signatory_name
                            ),

                        'signatory_title' =>
                            $request->input(
                                'signatory_title',
                                $letter->signatory_title
                            ),
                    ]);
                }
            }
        }

        /*
         * DITOLAK
         */
        elseif (
            $status === 'ditolak'
        ) {
            $result =
                $this->applicationService
                    ->reject(
                        $pendaftaran,
                        $catatan,
                        $admin
                    );
        }

        /*
         * REVISI
         */
        elseif (
            $status === 'revisi'
        ) {
            $result =
                $this->applicationService
                    ->requestRevision(
                        $pendaftaran,
                        $catatan,
                        $admin
                    );
        }

        /*
         * STATUS LAIN
         */
        else {
            $pendaftaran->update([
                'status' =>
                    $status,

                'catatan_admin' =>
                    $catatan,
            ]);

            $result =
                $pendaftaran
                    ->fresh()
                    ->load([
                        'bidang',
                        'documents',
                        'riwayat',
                    ]);

            $this->applicationService
                ->broadcastApplicationSync(
                    $result,
                    'application:updated'
                );
        }

        return response()->json([
            'success' => true,

            'message' =>
                'Status pendaftaran berhasil diperbarui.',

            'data' =>
                new PendaftaranDetailResource(
                    $result
                ),
        ]);
    }

    public function resubmit(
        StoreApplicationRequest $request,
        int $id
    ): JsonResponse {
        $pendaftaran =
            Pendaftaran::findOrFail(
                $id
            );

        $user =
            $request->user();

        /*
         * Authorization.
         */
        if (
            $pendaftaran->user_id !==
            $user->id
        ) {
            return response()->json([
                'success' => false,

                'message' =>
                    'Akses ditolak.',
            ], 403);
        }

        /*
         * Update data.
         */
        $result =
            $this->applicationService
                ->resubmit(
                    $pendaftaran,
                    $request->validated(),
                    $user
                );

        /*
         * Upload dokumen baru.
         */
        foreach (
            [
                'cv',
                'recommendation_letter',
            ] as $type
        ) {
            if (
                $request->hasFile(
                    $type
                )
            ) {
                $this->documentService->upload(
                    $result->id,
                    $type,
                    $request->file(
                        $type
                    )
                );
            }
        }

        $result =
            $result
                ->fresh()
                ->load([
                    'bidang',
                    'documents',
                    'riwayat',
                ]);

        return response()->json([
            'success' => true,

            'message' =>
                'Perbaikan pendaftaran berhasil dikirim ulang.',

            'data' =>
                new PendaftaranDetailResource(
                    $result
                ),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | CANCEL
    |--------------------------------------------------------------------------
    */

    public function cancel(
        Request $request,
        int $id
    ): JsonResponse {
        $pendaftaran =
            Pendaftaran::findOrFail(
                $id
            );

        $user =
            $request->user();

        /*
         * User biasa hanya dapat membatalkan
         * pengajuannya sendiri.
         */
        if (
            $pendaftaran->user_id !==
                $user->id &&
            !$user->isAdmin()
        ) {
            return response()->json([
                'success' => false,

                'message' =>
                    'Akses ditolak.',
            ], 403);
        }

        $reason =
            $request->input(
                'reason',
                'Dibatalkan oleh pemohon'
            );

        $result =
            $this->applicationService
                ->cancel(
                    $pendaftaran,
                    $user,
                    $reason
                );

        return response()->json([
            'success' => true,

            'message' =>
                'Pendaftaran berhasil dibatalkan.',

            'data' =>
                new PendaftaranDetailResource(
                    $result
                ),
        ]);
    }
}