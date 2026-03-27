<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Category;
use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserController extends Controller
{
    // Apply Sanctum authentication
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }

    /**
     * Create a new user and auto-assign categories/subcategories.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users',
            'phone' => 'required|string',
            'firm_name' => 'required|string',
            'business_type' => 'required|exists:business_type_mappings,id',
        ]);

        $password = Str::random(8);
        $userId = 'user-' . time();

        $user = User::create([
            'user_id' => $userId,
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'firm_name' => $request->firm_name,
            'business_type' => $request->business_type,
            'business_details' => $request->business_details ?? '',
            'additional_info' => $request->additional_info ?? '',
            'password' => Hash::make($password),
            'status' => 'Active',
            'host_application_id' => auth()->id(), // Link to host application
        ]);

        // Auto-assign categories & subcategories based on business_type
        $businessType = \App\Models\BusinessTypeMapping::with(['categories', 'subCategories'])
                            ->find($request->business_type);

        if ($businessType) {
            $user->categories()->sync($businessType->categories->pluck('id')->toArray());
            $user->subCategories()->sync($businessType->subCategories->pluck('id')->toArray());
        }

        return response()->json([
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'user_id' => $user->user_id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'phone' => $user->phone,
                    'firm_name' => $user->firm_name,
                    'business_type' => $user->business_type,
                    'business_details' => $user->business_details,
                    'additional_info' => $user->additional_info,
                    'status' => $user->status,
                    'created_at' => $user->created_at,
                    'categories' => $user->categories->map(fn($c) => ['id' => $c->id, 'name' => $c->name]),
                ],
                'credentials' => [
                    'user_id' => $userId,
                    'password' => $password,
                ]
            ]
        ]);
    }

    /**
     * Upload a document for a user.
     */
    public function uploadDocument(Request $request, User $user)
    {
        if ($user->host_application_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'file' => 'required|file|mimes:pdf,doc,docx,xls,xlsx|max:20480',
            'category' => 'nullable|string',
            'year' => 'nullable|integer',
        ]);

        $file = $request->file('file');
        $path = $file->store('documents');

        $doc = Document::create([
            'user_id' => $user->id,
            'name' => $file->getClientOriginalName(),
            'type' => $file->getClientOriginalExtension(),
            'path' => $path,
            'category' => $request->category,
            'year' => $request->year,
            'status' => 'Pending',
        ]);

        return response()->json($doc);
    }

    /**
     * List users for the authenticated host application.
     */
    public function index()
    {
        $users = User::with(['categories', 'subCategories', 'documents'])
                     ->where('host_application_id', auth()->id())
                     ->get();

        $formatted = $users->map(function($u) {
            return [
                'id' => $u->id,
                'user_id' => $u->user_id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone,
                'firm_name' => $u->firm_name,
                'business_type' => $u->business_type,
                'business_details' => $u->business_details,
                'additional_info' => $u->additional_info,
                'status' => $u->status,
                'created_at' => $u->created_at,
                'categories' => $u->categories->map(fn($c) => ['id' => $c->id, 'name' => $c->name]),
                'sub_categories' => $u->subCategories->map(fn($c) => ['id' => $c->id, 'name' => $c->name]),
                'documents' => $u->documents->map(fn($d) => [
                    'id' => $d->id,
                    'name' => $d->name,
                    'type' => $d->type,
                    'size' => $d->size,
                    'category' => $d->category,
                    'year' => $d->year,
                    'path' => $d->path,
                    'status' => $d->status,
                    'created_at' => $d->created_at,
                ]),
                'password' => '',
            ];
        });

        return response()->json(['users' => $formatted]);
    }

    /**
     * Update a user.
     */
    public function update(Request $request, User $user)
    {
        if ($user->host_application_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'phone' => 'required|string',
            'firm_name' => 'required|string',
            'business_type' => 'required|exists:business_type_mappings,id',
            'status' => 'required|in:Active,Inactive',
        ]);

        $user->update([
            'name' => $request->name,
            'email' => $request->email,
            'phone' => $request->phone,
            'firm_name' => $request->firm_name,
            'business_type' => $request->business_type,
            'business_details' => $request->business_details ?? '',
            'additional_info' => $request->additional_info ?? '',
            'status' => $request->status,
        ]);

        // Update categories & subcategories based on business_type
        $businessType = \App\Models\BusinessTypeMapping::with(['categories', 'subCategories'])
                            ->find($request->business_type);

        if ($businessType) {
            $user->categories()->sync($businessType->categories->pluck('id')->toArray());
            $user->subCategories()->sync($businessType->subCategories->pluck('id')->toArray());
        }

        $formattedUser = [
            'id' => $user->id,
            'user_id' => $user->user_id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'firm_name' => $user->firm_name,
            'business_type' => $user->business_type,
            'business_details' => $user->business_details,
            'additional_info' => $user->additional_info,
            'status' => $user->status,
            'created_at' => $user->created_at,
            'categories' => $user->categories->map(fn($c) => ['id' => $c->id, 'name' => $c->name]),
            'sub_categories' => $user->subCategories->map(fn($c) => ['id' => $c->id, 'name' => $c->name]),
            'documents' => $user->documents->map(fn($d) => ['id' => $d->id, 'status' => $d->status]),
            'password' => '',
        ];

        return response()->json(['user' => $formattedUser]);
    }

    /**
     * Delete a user and their documents.
     */
    public function destroy(User $user)
    {
        if ($user->host_application_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $user->categories()->detach();

        $user->documents->each(function($doc) {
            if (\Storage::exists($doc->path)) {
                \Storage::delete($doc->path);
            }
            $doc->delete();
        });

        $user->delete();

        return response()->json(['message' => 'User deleted successfully']);
    }
}