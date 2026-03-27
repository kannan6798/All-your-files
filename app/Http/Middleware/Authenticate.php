<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;
use Illuminate\Http\Request;

class Authenticate extends Middleware
{
    /**
     * Get the path the user should be redirected to when they are not authenticated.
     */
        
   protected function redirectTo(Request $request): ?string
{
    // For API calls, return null to trigger 401
    if ($request->is('api/*') || $request->expectsJson()) {
        return null;
    }

    // For web requests, redirect
    return route('login');
}
}
