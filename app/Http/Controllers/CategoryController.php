<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\SubCategory;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        return Category::with('subCategories')->get();
    }

    public function store(Request $request)
    {
        $category = Category::create([
            'name' => $request->name,
            'description' => $request->description
        ]);

        return response()->json($category);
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
