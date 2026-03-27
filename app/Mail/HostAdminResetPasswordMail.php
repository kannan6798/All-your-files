<?php

namespace App\Mail; // ✅ important

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable; // ✅ import Mailable
use Illuminate\Queue\SerializesModels;

class HostAdminResetPasswordMail extends Mailable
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
        return $this->subject('Host-Admin Password Reset Request')
                    ->view('emails.host-admin-reset-password')
                    ->with([
                        'token' => $this->token,
                        'email' => $this->email,
                    ]);
    }
}