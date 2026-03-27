<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\HostApplication;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class HostApplicationController extends Controller
{
    
 public function index(Request $request)
{
    // Get the authenticated admin via Sanctum
    $admin = $request->user('sanctum');

    if (!$admin) {
        return response()->json(['message' => 'Unauthorized'], 401);
    }

    // Fetch host applications using admin_id
    $hosts = HostApplication::where('admin_id', $admin->id)->get();

    return response()->json([
        'data' => $hosts,
        'message' => $hosts->isEmpty() 
            ? 'No host applications found for this admin' 
            : 'Host applications retrieved successfully'
    ], 200);
}


   
public function store(Request $request)
{
    // Get the authenticated admin
    $admin = $request->user('sanctum');

    if (!$admin) {
        return response()->json(['message' => 'Unauthorized'], 401);
    }

    // Validate request
    $request->validate([
        'name' => 'required|string|max:255',
        'plan' => 'required|in:Standard,Premium,Enterprise',
        'application_id' => 'required|string|unique:host_applications,application_id',
        'api_key' => 'required|string',
    ]);

    $plainApiKey = $request->api_key;

    // Create the host application and link to the authenticated admin
    $host = HostApplication::create([
        'name' => $request->name,
        'admin_id' => $admin->id, // link by admin ID
        'admin_email' => $request->admin_email,
        'plan' => $request->plan,
        'application_id' => $request->application_id,
        'api_key' => Hash::make($plainApiKey), // store hashed
    ]);

    // Return response with plain API key
    $response = $host->toArray();
    $response['api_key'] = $plainApiKey;

    return response()->json($response, 201);
}
    
  public function show(Request $request, $id)
{
    // Get the authenticated admin
    $admin = $request->user('sanctum');

    if (!$admin) {
        return response()->json(['message' => 'Unauthorized'], 401);
    }

    // Find the host application and make sure it belongs to this admin
    $host = HostApplication::where('id', $id)
        ->where('admin_id', $admin->id)
        ->first();

    if (!$host) {
        return response()->json(['message' => 'Host application not found or access denied'], 404);
    }

    return response()->json($host, 200);
}

    // Update a host application (only for the logged-in admin)
    public function update(Request $request, $id)
    {
        $admin = $request->user('sanctum');

        if (!$admin) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $host = HostApplication::where('id', $id)
            ->where('admin_email', $admin->email)
            ->first();

        if (!$host) {
            return response()->json(['message' => 'Not found'], 404);
        }

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'plan' => 'sometimes|in:Standard,Premium,Enterprise',
        ]);

        $host->update($request->only(['name', 'plan']));

        return response()->json($host);
    }

    // Delete a host application (only for the logged-in admin)
    public function destroy(Request $request, $id)
    {
        $admin = $request->user('sanctum');

        if (!$admin) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $host = HostApplication::where('id', $id)
            ->where('admin_email', $admin->email)
            ->first();

        if (!$host) {
            return response()->json(['message' => 'Not found'], 404);
        }

        $host->delete();

        return response()->json(['message' => 'Host Application deleted']);
    }
}