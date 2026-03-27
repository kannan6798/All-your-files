<?php

namespace App\Http\Controllers;

use App\Models\SubProcedure;
use Illuminate\Http\Request;

class SubProcedureController extends Controller
{

     public function __construct()
    {
        $this->middleware('auth:sanctum');
    }
    
    public function index()
    {
        // Fetch all sub-procedures with the related procedure
        return SubProcedure::with('procedure')->orderBy('id')->get();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'procedure_id' => 'required|exists:procedures,id',
            'description' => 'required|string|max:1000',
            'done_by' => 'nullable|array',
            'checked_by' => 'nullable|array',
            'files' => 'nullable|array',
        ]);

        $subProcedure = SubProcedure::create([
            'procedure_id' => $validated['procedure_id'],
            'description' => $validated['description'],
            'done_by' => $validated['done_by'] ?? ['member_id' => '', 'status' => 'pending'],
            'checked_by' => $validated['checked_by'] ?? ['member_id' => '', 'status' => 'pending'],
            'files' => $validated['files'] ?? [],
        ]);

        return response()->json($subProcedure);
    }

    public function update(Request $request, $id)
{
    $subProcedure = SubProcedure::findOrFail($id);

    $validated = $request->validate([
        'description' => 'required|string|max:1000',
    ]);

    $subProcedure->description = $validated['description'];
    $subProcedure->save();

    return response()->json($subProcedure);
}

public function sign(Request $request, $id)
{
    $subProc = SubProcedure::findOrFail($id);

    $field = $request->input('field'); // 'doneBy' or 'checkedBy'
    $memberId = $request->input('member_id');
    $status = $request->input('status');

    if (!in_array($field, ['doneBy', 'checkedBy'])) {
        return response()->json(['error' => 'Invalid field'], 400);
    }

    // Map frontend field to DB column
    $dbColumn = $field === 'doneBy' ? 'done_by' : 'checked_by';

    // Update sub-procedure
    $subProc->$dbColumn = [
        'member_id' => $memberId,
        'status' => $status,
    ];
    $subProc->save();

    // Update parent procedure's sign_off and status
    $procedure = $subProc->procedure;

    $subProcedures = $procedure->subProcedures;

    $allDone = $subProcedures->every(fn($sp) => ($sp->done_by['status'] ?? 'pending') === 'signed');
    $allChecked = $subProcedures->every(fn($sp) => ($sp->checked_by['status'] ?? 'pending') === 'signed');

    $signOff = $procedure->sign_off ?? [
        'staff' => 'pending',
        'senior' => 'pending',
        'teamLeader' => 'pending',
    ];

    $signOff['staff'] = $allDone ? 'signed' : $signOff['staff'];
    $signOff['senior'] = $allChecked ? 'signed' : $signOff['senior'];

    // Update procedure status
    $procedureStatus = $procedure->status;
    if ($allDone && $allChecked && ($signOff['teamLeader'] ?? 'pending') === 'signed') {
        $procedureStatus = 'completed';
    } elseif ($allDone || $allChecked) {
        $procedureStatus = 'in-progress';
    }

    $procedure->update([
        'sign_off' => $signOff,
        'status' => $procedureStatus,
    ]);

    return response()->json([
        'message' => 'Sub-procedure signed successfully',
        'sub_procedure' => $subProc,
        'sign_off' => $signOff,
        'status' => $procedureStatus,
    ]);
}

public function addFile(Request $request, $id)
{
    $subProc = SubProcedure::findOrFail($id);

    $file = $request->input('file');
    if (!$file || !is_array($file)) {
        return response()->json(['error' => 'Invalid file data'], 400);
    }

    // Decode existing files JSON or default to empty array
    $existingFiles = $subProc->files;
    if (is_string($existingFiles)) {
        $existingFiles = json_decode($existingFiles, true) ?: [];
    } elseif (!is_array($existingFiles)) {
        $existingFiles = [];
    }

    // Append new file
    $existingFiles[] = $file;
    $subProc->files = $existingFiles;
    $subProc->save();

    return response()->json($subProc);
}
}