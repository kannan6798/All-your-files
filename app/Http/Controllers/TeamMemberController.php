<?php

namespace App\Http\Controllers;

use App\Models\TeamMember;
use Illuminate\Http\Request;

class TeamMemberController extends Controller
{
    public function index()
    {
        return response()->json(TeamMember::all());
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:team_members,email',
            'role' => 'required|in:Staff,Senior,Team Leader',
        ]);

        // Prefix based on role
    $prefix = match ($request->role) {
        'Team Leader' => 'TL',
        'Senior' => 'SR',
        default => 'ST',
    };

    // Count ONLY same role
    $count = TeamMember::where('role', $request->role)->count() + 1;

    // Generate user_id
    $userId = $prefix . '-' . str_pad($count, 3, '0', STR_PAD_LEFT);

        $member = TeamMember::create([
            'name' => $request->name,
            'email' => $request->email,
            'role' => $request->role,
            'user_id' => $userId,
        ]);

        return response()->json($member, 201);
    }

    public function destroy($id)
    {
        $member = TeamMember::findOrFail($id);
        $member->delete();

        return response()->json(['message' => 'Deleted']);
    }

     public function getTeamLeader()
    {
        $teamLeader = TeamMember::where('role', 'Team Leader')->first();

        if (!$teamLeader) {
            return response()->json(['error' => 'No Team Leader found'], 404);
        }

        return response()->json([
            'id' => $teamLeader->id,       // for DB PK
            'user_id' => $teamLeader->user_id, // if frontend needs system user_id
            'name' => $teamLeader->name,
        ]);
    }
}
