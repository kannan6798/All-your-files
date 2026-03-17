<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\HostApplication;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class HostApplicationController extends Controller
{
    // List all host applications
    public function index()
    {
        return response()->json(HostApplication::all());
    }

    // Create a new host application
    public function store(Request $request)
{
    $request->validate([
        'name' => 'required|string|max:255',
        'admin_email' => 'required|email|unique:host_applications,admin_email',
        'plan' => 'required|in:Standard,Premium,Enterprise',
        'application_id' => 'required|string|unique:host_applications,application_id',
        'api_key' => 'required|string|unique:host_applications,api_key',
    ]);

    $host = HostApplication::create([
        'name' => $request->name,
        'admin_email' => $request->admin_email,
        'plan' => $request->plan,
        'application_id' => $request->application_id,
        'api_key' => $request->api_key,
    ]);

    return response()->json($host, 201);
}
    // Show a single host application
    public function show($id)
    {
        $host = HostApplication::findOrFail($id);
        return response()->json($host);
    }

    // Update a host application
    public function update(Request $request, $id)
    {
        $host = HostApplication::findOrFail($id);

        $request->validate([
            'name' => 'sometimes|string|max:255',
            'admin_email' => 'sometimes|email|unique:host_applications,admin_email,' . $host->id,
            'plan' => 'sometimes|in:Standard,Premium,Enterprise',
        ]);

        $host->update($request->only(['name', 'admin_email', 'plan']));

        return response()->json($host);
    }

    // Delete a host application
    public function destroy($id)
    {
        $host = HostApplication::findOrFail($id);
        $host->delete();

        return response()->json(['message' => 'Host Application deleted']);
    }
}