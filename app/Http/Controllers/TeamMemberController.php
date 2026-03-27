<?php

namespace App\Http\Controllers;

use App\Models\TeamMember;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class TeamMemberController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }

    /**
     * List all team members for the authenticated host application
     */
    public function index()
    {
        try {
            $teamMembers = TeamMember::where('host_application_id', auth()->id())->get();

            return response()->json([
                'success' => true,
                'data' => $teamMembers
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to fetch team members: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch team members'
            ], 500);
        }
    }

    /**
     * Store a new team member for the authenticated host application
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:team_members,email',
            'role' => 'required|in:Staff,Senior,Team Leader',
        ]);

        try {
            $prefix = match ($request->role) {
                'Team Leader' => 'TL',
                'Senior' => 'SR',
                default => 'ST',
            };

            // Count only within the same role for this host application
            $count = TeamMember::where('role', $request->role)
                ->where('host_application_id', auth()->id())
                ->count() + 1;

            $userId = $prefix . '-' . str_pad($count, 3, '0', STR_PAD_LEFT);

            $member = TeamMember::create([
                'name' => $request->name,
                'email' => $request->email,
                'role' => $request->role,
                'user_id' => $userId,
                'host_application_id' => auth()->id(),
            ]);

            return response()->json([
                'success' => true,
                'data' => $member
            ], 201);
        } catch (\Exception $e) {
            Log::error('Failed to create team member: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to create team member'
            ], 500);
        }
    }

    /**
     * Delete a team member for the authenticated host application
     */
    public function destroy($id)
    {
        try {
            $member = TeamMember::where('id', $id)
                ->where('host_application_id', auth()->id())
                ->firstOrFail();

            $member->delete();

            return response()->json([
                'success' => true,
                'message' => 'Deleted'
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to delete team member: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to delete team member'
            ], 500);
        }
    }

    /**
     * Get the first Team Leader for the authenticated host application
     */
    public function getTeamLeader()
    {
        try {
            $teamLeader = TeamMember::where('role', 'Team Leader')
                ->where('host_application_id', auth()->id())
                ->first();

            if (!$teamLeader) {
                return response()->json([
                    'success' => false,
                    'message' => 'No Team Leader found'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $teamLeader->id,
                    'user_id' => $teamLeader->user_id,
                    'name' => $teamLeader->name,
                    'host_application_id' => $teamLeader->host_application_id,
                ]
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to fetch team leader: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch team leader'
            ], 500);
        }
    }
}