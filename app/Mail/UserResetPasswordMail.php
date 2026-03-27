<?php

namespace App\Mail; // ✅ important

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable; // ✅ import Mailable
use Illuminate\Queue\SerializesModels;

class UserResetPasswordMail extends Mailable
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
        return $this->subject('User Password Reset Request')
                    ->view('emails.user-reset-password')
                    ->with([
                        'token' => $this->token,
                        'email' => $this->email,
                    ]);
    }
}