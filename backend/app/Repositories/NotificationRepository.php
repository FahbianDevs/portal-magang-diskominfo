<?php

namespace App\Repositories;

use App\Models\Notification;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class NotificationRepository
{
    public function __construct(
        protected Notification $model
    ) {}

    public function findById(int $id): ?Notification
    {
        return $this->model->find($id);
    }

    public function getByUser(int $userId, int $limit = 20): Collection
    {
        return $this->model->forUser($userId)
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    public function getUnreadByUser(int $userId): Collection
    {
        return $this->model->forUser($userId)->unread()
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function create(array $data): Notification
    {
        return $this->model->create($data);
    }

    public function markAsRead(Notification $notification): void
    {
        $notification->markAsRead();
    }

    public function markAllAsRead(int $userId): int
    {
        return $this->model->forUser($userId)
            ->unread()
            ->update(['read_at' => now()]);
    }

    public function getUnreadCount(int $userId): int
    {
        return $this->model->forUser($userId)->unread()->count();
    }

    public function paginate(int $userId, int $perPage = 15): LengthAwarePaginator
    {
        return $this->model->forUser($userId)
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }
}
