<?php

namespace App\Mail;

use App\Models\Akun;
use App\Models\TokenReset;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ResetPasswordMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $tautanReset;

    public function __construct(
        public Akun $akun,
        public TokenReset $tokenReset,
        public int $masaBerlakuMenit
    ) {
        $this->tautanReset = url('/admin/reset/'.$tokenReset->token);
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Reset Kata Sandi - Rias Pesta Inventory',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.reset_password',
        );
    }
}
