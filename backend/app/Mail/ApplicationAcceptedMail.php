<?php

namespace App\Mail;

use App\Models\Pendaftaran;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ApplicationAcceptedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public User $user, public Pendaftaran $pendaftaran) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Selamat! Pendaftaran PKL Anda Diterima - Diskominfo');
    }

    public function content(): Content
    {
        return new Content(markdown: 'emails.application-accepted');
    }
}
