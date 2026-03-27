<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HostApplication;
use Illuminate\Support\Facades\Log;
use App\Models\HostAdmin;
use Illuminate\Support\Facades\Hash;
use App\Models\HostAdminProfile;
use Illuminate\Support\Str; // for token name
use Illuminate\Support\Facades\Password; // ✅ THIS LINE
use Illuminate\Support\Facades\Mail;
use App\Mail\HostAdminResetPasswordMail;


class HostAdminAuthController extends Controller
{
   public function login(Request $request)
{
    Log::info('Host Admin login attempt:', [
        'application_id' => $request->application_id,
        'email' => $request->email
    ]);

    $request->validate([
        'application_id' => 'required|string',
        'email' => 'required|email',
        'password' => 'required|string',
    ]);

    $application = HostApplication::where('application_id', $request->application_id)
        ->where('admin_email', $request->email)
        ->first();

    if (!$application || !Hash::check($request->password, $application->api_key)) {
        Log::warning('Login failed: Invalid credentials', [
            'application_id' => $request->application_id,
            'email' => $request->email
        ]);
        return response()->json([
            'message' => 'Invalid credentials or Application ID/API Key'
        ], 401);
    }

    // Create Sanctum token
    $token = $application->createToken('host-admin-token')->plainTextToken;

    Log::info('Login successful for admin:', ['email' => $request->email]);

    return response()->json([
        'message' => 'Host Admin login successful',
        'role' => 'host_admin',
        'token' => $token,
        'application' => [
            'id' => $application->id,
            'application_id' => $application->application_id,
            'admin_email' => $application->admin_email,
        ]
    ]);
}

public function updateProfile(Request $request)
{
    // Get the authenticated admin via Sanctum
    $admin = $request->user('sanctum');

    if (!$admin) {
        return response()->json(['message' => 'Admin not found'], 404);
    }

    // Validation
    $request->validate([
        'name' => 'nullable|string|max:255',
        'email' => 'required|email|unique:host_applications,admin_email,' . $admin->id,
        'mobile' => 'nullable|string|max:20',
        'profile_image' => 'nullable|image|max:2048',
        'current_password' => 'nullable|required_with:new_password|string',
        'new_password' => 'nullable|string|min:6|confirmed',
    ]);

    // Update password if provided
    if ($request->filled('new_password')) {

        $currentPasswordInput = $request->current_password;

        // Check current password against stored hash
        if (!Hash::check($currentPasswordInput, $admin->api_key)) {
            return response()->json(['message' => 'Current password is incorrect'], 400);
        }

        $admin->api_key = Hash::make($request->new_password);
    }

    // Update email
    $admin->admin_email = $request->email;
    $admin->save();

    // Update or create profile
    $profile = $admin->profile()->firstOrNew();

    if ($request->hasFile('profile_image')) {
        $path = $request->file('profile_image')->store('profile_images', 'public');
        $profile->profile_image = $path;
    }

    if ($request->filled('name')) $profile->name = $request->name;
    if ($request->filled('mobile')) $profile->mobile = $request->mobile;

    $profile->save();

    return response()->json([
        'message' => 'Profile updated successfully',
        'profile' => [
            'host_admin_id' => $admin->id,
            'name' => $profile->name,
            'mobile' => $profile->mobile,
            'profile_image' => $profile->profile_image,
            'email' => $admin->admin_email,
            'application_id' => $admin->application_id, // Safe: from authenticated user
        ],
    ]);
}
    

    public function getProfile(Request $request)
{
    // Get the authenticated admin via Sanctum
    $admin = $request->user('sanctum');

    if (!$admin) {
        return response()->json(['message' => 'Admin not found'], 404);
    }

    // Get profile, or null if it doesn't exist
    $profile = $admin->profile;

    return response()->json([
        'profile' => [
            'host_admin_id' => $admin->id,
            'name' => $profile->name ?? null,
            'mobile' => $profile->mobile ?? null,
            'profile_image' => $profile->profile_image ?? null,
            'email' => $admin->admin_email,
            'application_id' => $admin->application_id, // Safe, from authenticated user
        ],
    ]);
}

 public function hostCheckSession(Request $request)
{
    $admin = $request->user('sanctum'); // get admin from token

    if ($admin) {
        return response()->json([
            'logged_in' => true,
            'user' => [
                'id' => $admin->id,
                'email' => $admin->admin_email,
                'application_id' => $admin->application_id,
                'name' => $admin->name, // ✅ ADD THIS
                'plan' => $admin->plan,
            ],
            'role' => 'host_admin',
        ]);
    }

    return response()->json(['logged_in' => false]);
}


public function resetPassword(Request $request)
{
    $request->validate([
        'email' => 'required|email|exists:host_applications,admin_email',
    ]);

    $admin = HostApplication::where('admin_email', $request->email)->first();

    // Generate password reset token
    $token = Password::broker('hostApplication')->createToken($admin);

    // Send email using the correct field
    Mail::to($admin->admin_email)
        ->send(new HostAdminResetPasswordMail($token, $admin->admin_email));

    return response()->json([
        'message' => 'Password reset link sent successfully.'
    ]);
}
    // ✅ Show the reset password form
    public function showResetForm(Request $request)
    {
        return view('host-admin.reset-password-form', [
            'token' => $request->token,
            'email' => $request->email,
        ]);
    }

    // ✅ Handle form submission and save new password
   public function submitNewPassword(Request $request)
{
    $request->validate([
        'token' => 'required|string',
        'admin_email' => 'required|email|exists:host_applications,admin_email',
        'password' => 'required|string|min:8|confirmed',
    ]);

    $status = Password::broker('hostApplication')->reset(
        $request->only('admin_email', 'password', 'password_confirmation', 'token'),
        function ($admin, $password) {
            $admin->api_key = Hash::make($password);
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