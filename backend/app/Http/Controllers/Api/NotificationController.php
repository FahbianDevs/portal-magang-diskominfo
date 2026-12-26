<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Repositories\NotificationRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(
        protected NotificationRepository $notificationRepository
    ) {}

    public function index(Request $request): JsonResponse
    {
        $notifications = $this->notificationRepository->getByUser($request->user()->id);

        return response()->json([
            'success' => true,
            'data' => NotificationResource::collection($notifications),
            'unread_count' => $this->notificationRepository->getUnreadCount($request->user()->id),
        ]);
    }

    public function markAsRead(int $id, Request $request): JsonResponse
    {
        $notification = $this->notificationRepository->findById($id);

        if (! $notification || $notification->user_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Notifikasi tidak ditemukan.',
            ], 404);
        }

        $this->notificationRepository->markAsRead($notification);

        return response()->json([
            'success' => true,
            'message' => 'Notifikasi ditandai telah dibaca.',
        ]);
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $count = $this->notificationRepository->markAllAsRead($request->user()->id);

        return response()->json([
            'success' => true,
            'message' => "{$count} notifikasi ditandai telah dibaca.",
        ]);
    }
}
