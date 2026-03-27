<?php

namespace App\Mail; // ✅ important

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable; // ✅ import Mailable
use Illuminate\Queue\SerializesModels;

class AdminResetPasswordMail extends Mailable
{
    use Queueable, SerializesModels;

    public $token;
    public $email;

    public function __construct($token, $email)
    {
        $this->token = $token;
        $this->email = $email;
    }

    public function build()
    {
        return $this->subject('Admin Password Reset Request')
                    ->view('emails.admin-reset-password')
                    ->with([
                        'token' => $this->token,
                        'email' => $this->email,
                    ]);
    }
}