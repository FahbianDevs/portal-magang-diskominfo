<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordResetOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public string $otpCode
    ) {}

    /*
    |--------------------------------------------------------------------------
    | SUBJECT EMAIL
    |--------------------------------------------------------------------------
    */

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Kode OTP Reset Kata Sandi - Diskominfo PKL',
        );
    }

    /*
    |--------------------------------------------------------------------------
    | CONTENT EMAIL
    |--------------------------------------------------------------------------
    */

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.password-reset-otp',

            with: [
                'user' => $this->user,
                'otpCode' => $this->otpCode,
            ],
        );
    }

    /*
    |--------------------------------------------------------------------------
    | ATTACHMENTS
    |--------------------------------------------------------------------------
    */

    public function attachments(): array
    {
        return [];
    }
}
