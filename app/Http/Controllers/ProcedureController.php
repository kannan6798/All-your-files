<?php

namespace App\Http\Controllers;

use App\Models\Procedure;
use Illuminate\Http\Request;

class ProcedureController extends Controller
{
    public function index()
{
    $procedures = Procedure::with(['subProcedures' => function ($q) {
        $q->orderBy('id'); // or by 'order' if you have an order column
    }])->orderBy('order')->get();

    return response()->json($procedures);
}
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'order' => 'required|integer',
            'status' => 'required|string',
            'locked' => 'required|boolean',
            'signOff' => 'array',
        ]);

        $procedure = Procedure::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? '',
            'order' => $validated['order'],
            'status' => $validated['status'],
            'locked' => $validated['locked'],
            'sign_off' => $validated['signOff'] ?? ['staff'=>'pending','senior'=>'pending','teamLeader'=>'pending'],
        ]);

        return response()->json($procedure);
    }

    public function update(Request $request, $id)
{
    $procedure = Procedure::findOrFail($id);

    $validated = $request->validate([
        'description' => 'required|string|max:1000',
    ]);

    $procedure->description = $validated['description'];
    $procedure->save();

    return response()->json($procedure);
}

public function signOff(Request $request, $id)
{
    $procedure = Procedure::findOrFail($id);

    // ✅ FIX: handle both string and array
    $signOff = is_array($procedure->sign_off)
        ? $procedure->sign_off
        : json_decode($procedure->sign_off, true);

    // Default fallback
    if (!$signOff) {
        $signOff = [
            'staff' => 'pending',
            'senior' => 'pending',
            'teamLeader' => 'pending',
        ];
    }


    // ✅ Update TL sign
    $signOff['teamLeader'] = 'signed';

    // ✅ Save (encode ONLY if needed)
    $procedure->sign_off = json_encode($signOff);
    $procedure->status = 'completed';
    $procedure->save();

    return response()->json([
        'message' => 'Procedure signed off successfully',
        'sign_off' => $signOff,
        'status' => $procedure->status,
    ]);
}


 public function lock($id)
    {
        $procedure = Procedure::findOrFail($id);

        // Decode sign_off JSON if stored as JSON in DB
        $signOff = is_string($procedure->sign_off) ? json_decode($procedure->sign_off, true) : $procedure->sign_off;

        if (
            !$signOff ||
            $signOff['staff'] !== 'signed' ||
            $signOff['senior'] !== 'signed' ||
            $signOff['teamLeader'] !== 'signed'
        ) {
            return response()->json([
                'error' => 'All three sign-offs (Staff, Senior, Team Leader) must be completed before locking.'
            ], 400);
        }

        $procedure->locked = true;
        $procedure->status = 'locked';
        $procedure->save();

        return response()->json([
            'message' => 'Procedure locked successfully.',
            'procedure' => $procedure
        ]);
    }
    
}