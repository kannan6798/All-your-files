<?php

namespace App\Http\Controllers\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str; // for token name
use Illuminate\Support\Facades\Password; // ✅ THIS LINE
use Illuminate\Support\Facades\Mail;
use App\Mail\UserResetPasswordMail;


class UserPortalController extends Controller
{
    public function login(Request $request)
{
    $request->validate([
        'email' => 'required|email',
        'password' => 'required',
    ]);

    $user = User::where('email', $request->email)->first();

    if (!$user || !Hash::check($request->password, $user->password)) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    // Create a Sanctum token for API authentication
    $token = $user->createToken('API Token')->plainTextToken;

    return response()->json([
        'message' => 'Login successful',
        'user' => $user,
        'token' => $token  // <- Important!
    ]);
}

public function checkSession(Request $request)
    {
        $user = $request->user('sanctum'); // get admin from token

        if ($user) {
            return response()->json([
                'logged_in' => true,
                'user' => $user->only(['id','name','email']), // hide sensitive info               
            ]);
        }

        return response()->json(['logged_in' => false]);
    }


     public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:user,email',
        ]);

        $admin = User::where('email', $request->email)->first();

        $token = Password::broker('user')->createToken($admin);

        Mail::to($admin->email)->send(new UserResetPasswordMail($token, $admin->email));

        return response()->json([
            'message' => 'Password reset link sent to your email.'
        ]);
    }

    // ✅ Show the reset password form
    public function showResetForm(Request $request)
    {
        return view('user.reset-password-form', [
            'token' => $request->token,
            'email' => $request->email,
        ]);
    }

    // ✅ Handle form submission and save new password
   public function submitNewPassword(Request $request)
{
    $request->validate([
        'token' => 'required|string',
        'email' => 'required|email|exists:user,email',
        'password' => 'required|string|min:8|confirmed',
    ]);

    $status = Password::broker('user')->reset(
        $request->only('email', 'password', 'password_confirmation', 'token'),
        function ($admin, $password) {
            $admin->password = Hash::make($password);
            $admin->save();
        }
    );

    if ($status === Password::PASSWORD_RESET) {
        // ✅ Return JSON response for React SPA
        return response()->json([
            'success' => true,
            'message' => 'Password reset successfully. You can now log in.',
        ]);
    }

    return response()->json([
        'success' => false,
        'message' => 'Invalid token or email.',
    ], 400);
}
}
