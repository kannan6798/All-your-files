<?php
namespace App\Http\Controllers;

use App\Models\BusinessTypeMapping;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;


class BusinessTypeMappingController extends Controller
{

   // Apply Sanctum authentication
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }

     public function index() {
        try {
            // Only fetch mappings belonging to authenticated host application
            $mappings = BusinessTypeMapping::with(['categories.subCategories', 'subCategories'])
                ->where('host_application_id', auth()->id())
                ->get();

            return response()->json([
                'success' => true,
                'data' => $mappings
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to fetch mappings: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch mappings'
            ], 500);
        }
    }

   public function store(Request $request) {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'categories' => 'array|required',
            'categories.*' => 'exists:categories,id',
            'subcategories' => 'array',
            'subcategories.*' => 'exists:sub_categories,id'
        ]);

        try {
            $mapping = BusinessTypeMapping::create([
                'host_application_id' => auth()->id(), // associate with authenticated host application
                'name' => $request->name,
                'description' => $request->description,
            ]);

            $mapping->categories()->sync($request->categories);
            $mapping->subCategories()->sync($request->subcategories ?? []);

            return response()->json([
                'success' => true,
                'data' => $mapping->load('categories.subCategories')
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to create mapping: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to create mapping'
            ], 500);
        }
    }

public function update(Request $request, $id) {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'categories' => 'array|required',
            'categories.*' => 'exists:categories,id',
            'subcategories' => 'array',
            'subcategories.*' => 'exists:sub_categories,id'
        ]);

        $mapping = BusinessTypeMapping::where('host_application_id', auth()->id())
            ->findOrFail($id);

        $mapping->update([
            'name' => $request->name,
            'description' => $request->description,
        ]);

        $mapping->categories()->sync($request->categories);
        $mapping->subCategories()->sync($request->subcategories ?? []);

        return response()->json([
            'success' => true,
            'data' => $mapping->load('categories.subCategories')
        ]);
    }
    public function destroy($id) {
        $mapping = BusinessTypeMapping::where('host_application_id', auth()->id())
            ->findOrFail($id);

        $mapping->delete();

        return response()->json([
            'success' => true,
            'message' => 'Deleted successfully'
        ]);
    }
}