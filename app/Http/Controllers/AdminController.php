<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\Admin;
use App\Models\AdminProfile;
use Illuminate\Support\Str; // for token name
use Illuminate\Support\Facades\Password; // ✅ THIS LINE
use Illuminate\Support\Facades\Mail;
use App\Mail\AdminResetPasswordMail;


class AdminController extends Controller
{
    // Login method
   public function login(Request $request)
{
    $request->validate([
        'email' => 'required|email',
        'password' => 'required',
    ]);

    $admin = Admin::where('email', $request->email)->first();

    if (!$admin || !Hash::check($request->password, $admin->password)) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    // Create a Sanctum token for API authentication
    $token = $admin->createToken('API Token')->plainTextToken;

    return response()->json([
        'message' => 'Login successful',
        'role' => $admin->role,
        'user' => $admin,
        'token' => $token  // <- Important!
    ]);
}

    // Check session (works for API token)
    public function checkSession(Request $request)
    {
        $admin = $request->user('sanctum'); // get admin from token

        if ($admin) {
            return response()->json([
                'logged_in' => true,
                'user' => $admin,
                'role' => $admin->role,
            ]);
        }

        return response()->json(['logged_in' => false]);
    }

    // Update Admin Profile (name, mobile, image, password)
 public function updateProfile(Request $request)
{
    $admin = $request->user('sanctum');

    if (!$admin) {
        return response()->json(['message' => 'Admin not found'], 404);
    }

    // Validate request
    $request->validate([
        'name' => 'nullable|string|max:255',
        'email' => 'required|email|unique:admins,email,' . $admin->id,
        'mobile' => 'nullable|string|max:20',
        'profile_image' => 'nullable|image|max:2048',
        'current_password' => 'nullable|required_with:new_password|string',
        'new_password' => 'nullable|string|min:6|confirmed',
    ]);

    // Change password if provided
    if ($request->filled('new_password')) {
        if (!Hash::check($request->current_password, $admin->password)) {
            return response()->json(['message' => 'Current password is incorrect'], 400);
        }
        $admin->password = Hash::make($request->new_password);
    }

    // Update admin email
    $admin->email = $request->email;
    $admin->save();

    // Fetch existing profile
    $profile = $admin->profile;

    if (!$profile) {
        // ✅ First-time profile creation
        $profile = new AdminProfile();
        $profile->admin_id = $admin->id;
    }

    // Update profile fields
    if ($request->hasFile('profile_image')) {
        $path = $request->file('profile_image')->store('profile_images', 'public');
        $profile->profile_image = $path;
    }

    if ($request->filled('name')) {
        $profile->name = $request->name;
    }

    if ($request->filled('mobile')) {
        $profile->mobile = $request->mobile;
    }

    // Save profile (either newly created or existing)
    $profile->save();

    return response()->json([
        'message' => 'Profile updated successfully',
        'profile' => [
            'admin_id' => $admin->id,
            'name' => $profile->name,
            'mobile' => $profile->mobile,
            'profile_image' => $profile->profile_image,
            'email' => $admin->email,
        ],
    ]);
}
    // Get Admin Profile
 public function getProfile(Request $request)
{
    $admin = $request->user('sanctum');

    if (!$admin) {
        return response()->json(['message' => 'Admin not found'], 404);
    }

    $profile = $admin->profile;

    // If profile doesn't exist, create it OR return null
    if (!$profile) {
        $profile = new AdminProfile();
        $profile->admin_id = $admin->id;
        $profile->name = '';
        $profile->mobile = '';
        $profile->profile_image = null;
        $profile->save();
    }

    return response()->json([
        'admin_id' => $admin->id,
        'name' => $profile->name,
        'email' => $admin->email,
        'mobile' => $profile->mobile,
        'profile_image' => $profile->profile_image,
    ]);
}

   public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:admins,email',
        ]);

        $admin = Admin::where('email', $request->email)->first();

        $token = Password::broker('admins')->createToken($admin);

        Mail::to($admin->email)->send(new AdminResetPasswordMail($token, $admin->email));

        return response()->json([
            'message' => 'Password reset link sent successfully.'
        ]);
    }

    // ✅ Show the reset password form
    public function showResetForm(Request $request)
    {
        return view('admin.reset-password-form', [
            'token' => $request->token,
            'email' => $request->email,
        ]);
    }

    // ✅ Handle form submission and save new password
   public function submitNewPassword(Request $request)
{
    $request->validate([
        'token' => 'required|string',
        'email' => 'required|email|exists:admins,email',
        'password' => 'required|string|min:8|confirmed',
    ]);

    $status = Password::broker('admins')->reset(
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