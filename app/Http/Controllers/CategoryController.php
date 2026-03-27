<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\SubCategory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class CategoryController extends Controller
{

  // Apply Sanctum authentication
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }

   public function index()
{
    try {
        // Fetch categories with their subcategories for the authenticated host application
        $categories = Category::with(['subCategories'])
            ->where('host_application_id', auth()->id())
            ->get();

        // Format categories to ensure each subcategory is included as a nested array
        $formatted = $categories->map(function ($cat) {
            return [
                'id' => $cat->id,
                'name' => $cat->name,
                'description' => $cat->description,
                'subCategories' => $cat->subCategories->map(function ($sub) {
                    return [
                        'id' => $sub->id,
                        'name' => $sub->name,
                        'description' => $sub->description,
                    ];
                }),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $formatted
        ]);
    } catch (\Exception $e) {
        Log::error('Failed to fetch categories: ' . $e->getMessage());

        return response()->json([
            'success' => false,
            'message' => 'Failed to fetch categories'
        ], 500);
    }
}
   public function store(Request $request)
{
    $request->validate([
        'name' => 'required|string|max:255',
        'description' => 'nullable|string',
    ]);

    try {
        // Fill host_application_id from authenticated host application
        $category = Category::create([
            'host_application_id' => auth()->id(), // currently logged-in host application
            'name' => $request->name,
            'description' => $request->description,
        ]);

        return response()->json([
            'success' => true,
            'data' => $category
        ]);
    } catch (\Exception $e) {
        Log::error('Failed to create category: ' . $e->getMessage());

        return response()->json([
            'success' => false,
            'message' => 'Failed to create category'
        ], 500);
    }
}

    public function update(Request $request, $id)
    {
        $category = Category::findOrFail($id);

        $category->update([
            'name' => $request->name,
            'description' => $request->description
        ]);

        return response()->json($category);
    }

    public function destroy($id)
    {
        Category::destroy($id);
        return response()->json(['message' => 'Deleted']);
    }

    public function storeSub(Request $request)
    {
        $sub = SubCategory::create([
            'category_id' => $request->category_id,
            'name' => $request->name,
            'description' => $request->description
        ]);

        return response()->json($sub);
    }

    public function updateSub(Request $request, $id)
    {
        $sub = SubCategory::findOrFail($id);

        $sub->update([
            'name' => $request->name,
            'description' => $request->description
        ]);

        return response()->json($sub);
    }

    public function deleteSub($id)
    {
        SubCategory::destroy($id);
        return response()->json(['message' => 'Deleted']);
    }
}
