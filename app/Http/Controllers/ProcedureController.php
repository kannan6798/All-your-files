<?php

namespace App\Http\Controllers;

use App\Models\Procedure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ProcedureController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }

    // List all procedures for the authenticated host
    public function index()
    {
        try {
            $procedures = Procedure::with(['subProcedures' => function ($q) {
                $q->orderBy('id');
            }])
            ->where('host_application_id', auth()->id())
            ->orderBy('order')
            ->get();

            return response()->json([
                'success' => true,
                'data' => $procedures
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to fetch procedures: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch procedures'
            ], 500);
        }
    }

    // Create a new procedure for the authenticated host
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'order' => 'required|integer',
            'status' => 'required|string',
            'locked' => 'required|boolean',
            'signOff' => 'nullable|array',
        ]);

        try {
            $user = auth()->user();
            if (!$user) {
                return response()->json(['success' => false, 'message' => 'Unauthenticated'], 401);
            }

            $procedure = Procedure::create([
                'host_application_id' => $user->id,
                'name' => $validated['name'],
                'description' => $validated['description'] ?? '',
                'order' => $validated['order'],
                'status' => $validated['status'],
                'locked' => $validated['locked'],
                'sign_off' => $validated['signOff'] ?? [
                    'staff' => 'pending',
                    'senior' => 'pending',
                    'teamLeader' => 'pending'
                ],
            ]);

            return response()->json([
                'success' => true,
                'data' => $procedure
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to create procedure: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to create procedure'
            ], 500);
        }
    }

    // Update procedure description (host-specific)
    public function update(Request $request, $id)
    {
        $procedure = Procedure::where('id', $id)
            ->where('host_application_id', auth()->id())
            ->firstOrFail();

        $validated = $request->validate([
            'description' => 'required|string|max:1000',
        ]);

        try {
            $procedure->update([
                'description' => $validated['description']
            ]);

            return response()->json([
                'success' => true,
                'data' => $procedure
            ]);
        } catch (\Exception $e) {
            Log::error("Failed to update procedure $id: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to update procedure'
            ], 500);
        }
    }

    // Team leader sign-off (host-specific)
    public function signOff($id)
    {
        $procedure = Procedure::where('id', $id)
            ->where('host_application_id', auth()->id())
            ->firstOrFail();

        // Normalize sign_off
        $signOff = $procedure->sign_off;
        if (is_string($signOff)) {
            $signOff = json_decode($signOff, true);
        }
        if (!is_array($signOff)) {
            $signOff = ['staff' => 'pending', 'senior' => 'pending', 'teamLeader' => 'pending'];
        }

        $signOff['teamLeader'] = 'signed';

        try {
            $procedure->update([
                'sign_off' => json_encode($signOff),
                'status' => 'completed'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Procedure signed off successfully',
                'sign_off' => $signOff,
                'status' => $procedure->status
            ]);
        } catch (\Exception $e) {
            Log::error("Failed to sign off procedure $id: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to sign off procedure'
            ], 500);
        }
    }

    // Lock procedure if all sign-offs are complete (host-specific)
    public function lock($id)
    {
        $procedure = Procedure::where('id', $id)
            ->where('host_application_id', auth()->id())
            ->firstOrFail();

        // Normalize sign_off
        $signOff = $procedure->sign_off;
        if (is_string($signOff)) {
            $signOff = json_decode($signOff, true);
        }

        if (
            !$signOff ||
            $signOff['staff'] !== 'signed' ||
            $signOff['senior'] !== 'signed' ||
            $signOff['teamLeader'] !== 'signed'
        ) {
            return response()->json([
                'success' => false,
                'message' => 'All three sign-offs (Staff, Senior, Team Leader) must be completed before locking.'
            ], 400);
        }

        try {
            $procedure->update([
                'locked' => true,
                'status' => 'locked'
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Procedure locked successfully',
                'procedure' => $procedure
            ]);
        } catch (\Exception $e) {
            Log::error("Failed to lock procedure $id: " . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to lock procedure'
            ], 500);
        }
    }
}