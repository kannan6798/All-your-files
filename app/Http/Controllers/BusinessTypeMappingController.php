<?php
namespace App\Http\Controllers;

use App\Models\BusinessTypeMapping;
use Illuminate\Http\Request;

class BusinessTypeMappingController extends Controller
{
    public function index() {
        // Eager load categories and their subcategories
        $mappings = BusinessTypeMapping::with(['categories.subCategories', 'subCategories'])->get();
        return response()->json($mappings);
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

    $mapping = BusinessTypeMapping::create([
        'name' => $request->name,
        'description' => $request->description,
    ]);

    $mapping->categories()->sync($request->categories);
    $mapping->subCategories()->sync($request->subcategories ?? []);

    return response()->json($mapping->load('categories.subCategories'));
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

    $mapping = BusinessTypeMapping::findOrFail($id);
    $mapping->update([
        'name' => $request->name,
        'description' => $request->description,
    ]);

    $mapping->categories()->sync($request->categories);
    $mapping->subCategories()->sync($request->subcategories ?? []);

    return response()->json($mapping->load('categories.subCategories'));
}
    public function destroy($id) {
        $mapping = BusinessTypeMapping::findOrFail($id);
        $mapping->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}