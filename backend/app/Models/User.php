<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;
    use HasFactory;
    use Notifiable;

    /*
    |--------------------------------------------------------------------------
    | MASS ASSIGNMENT
    |--------------------------------------------------------------------------
    */

    protected $fillable = [
        'email',
        'password',
        'role',
        'email_verified_at',
    ];

    /*
    |--------------------------------------------------------------------------
    | HIDDEN ATTRIBUTES
    |--------------------------------------------------------------------------
    */

    protected $hidden = [
        'password',
        'remember_token',
    ];

    /*
    |--------------------------------------------------------------------------
    | CASTS
    |--------------------------------------------------------------------------
    */

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',

            /*
             * Laravel akan melakukan hashing otomatis
             * ketika password disimpan dalam bentuk plain text.
             */
            'password' => 'hashed',
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | RELATIONSHIPS
    |--------------------------------------------------------------------------
    */

    /**
     * Profil pemohon milik user.
     */
    public function profile(): HasOne
    {
        return $this->hasOne(
            ProfilPemohon::class,
            'user_id',
            'id'
        );
    }

    /**
     * Daftar pendaftaran PKL user.
     */
    public function pendaftaran(): HasMany
    {
        return $this->hasMany(
            Pendaftaran::class,
            'user_id',
            'id'
        );
    }

    /**
     * Notifikasi aplikasi milik user.
     */
    public function notifications(): HasMany
    {
        return $this->hasMany(
            Notification::class,
            'user_id',
            'id'
        );
    }

    /**
     * Activity logs user.
     */
    public function activityLogs(): HasMany
    {
        return $this->hasMany(
            ActivityLog::class,
            'user_id',
            'id'
        );
    }

    /**
     * OTP verifikasi user.
     */
    public function otpVerifications(): HasMany
    {
        return $this->hasMany(
            OtpVerification::class,
            'user_id',
            'id'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | SCOPES
    |--------------------------------------------------------------------------
    */

    public function scopeAdmin($query)
    {
        return $query->where(
            'role',
            'admin'
        );
    }

    public function scopeApplicant($query)
    {
        return $query->where(
            'role',
            'user'
        );
    }

    public function scopeVerified($query)
    {
        return $query->whereNotNull(
            'email_verified_at'
        );
    }

    /*
    |--------------------------------------------------------------------------
    | HELPERS
    |--------------------------------------------------------------------------
    */

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isApplicant(): bool
    {
        return $this->role === 'user';
    }

    public function isVerified(): bool
    {
        return $this->email_verified_at !== null;
    }
}
