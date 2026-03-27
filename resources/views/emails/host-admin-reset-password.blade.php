<!DOCTYPE html>
<html>
<head>
    <title>Admin Password Reset</title>
</head>
<body>
    <p>Hello Host-Admin,</p>
    <p>You requested a password reset. Click the link below to reset your password:</p>
    <p>
        <a href="{{ url('/host-admin/reset-password-form?token=' . $token . '&email=' . $email) }}">
            Reset Password
        </a>
    </p>
    <p>If you did not request this, ignore this email.</p>
</body>
</html>