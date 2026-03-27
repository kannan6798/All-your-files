<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class EnsureAdmin
{
    /**
     * Handle an incoming request.
     */
     public function handle(Request $request, Closure $next)
{
    // Get user from Sanctum token
    $user = $request->user();

    // Check if logged in
    if (!$user) {
        return response()->json(['message' => 'Unauthorized'], 401);
    }

    // Check role (case-insensitive safe)
    if (isset($user->role) && strtolower($user->role) !== 'admin') {
        return response()->json([
            'message' => 'Forbidden: You do not have permission'
        ], 403);
    }

    return $next($request);
}
}