<?php

namespace App\Http\Controllers;

use App\Models\Document;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Models\User;

class DocumentController extends Controller
{

    // Apply Sanctum authentication
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }
    public function upload(Request $request)
    {
        // Validate files and additional fields
        $request->validate([
            'user_id' => 'required|exists:user,id', // ✅ use singular table 'user'
            'files.*' => 'required|file|mimes:pdf,doc,docx,xls,xlsx|max:20480', // 20MB max
            'year' => 'nullable|integer',
            'category' => 'nullable|string|max:255',
        ]);

        $uploadedDocuments = [];

        // Check if files are present
        if ($request->hasFile('files')) {
            foreach ($request->file('files') as $file) {
                // Store the file in 'documents' folder in public storage
                $filePath = $file->store('documents', 'public');

                // Create document record in database
                $document = Document::create([
                    'user_id' => $request->input('user_id'),
                    'name' => pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
                    'type' => $file->getClientOriginalExtension(),
                    'file' => $filePath,
                    'path' => 'documents/' . $file->getClientOriginalName(),
                    'size' => $file->getSize(), 
                    'year' => $request->input('year'),
                    'category' => $request->input('category'),
                    'status' => 'Pending',
                ]);

                $uploadedDocuments[] = $document;
            }
        }

        return response()->json([
            'message' => count($uploadedDocuments) . ' document(s) uploaded successfully',
            'documents' => $uploadedDocuments,
        ]);
    }

    public function destroy($id)
{
    $document = Document::findOrFail($id);

    // Delete the file from storage
    if (file_exists(storage_path('app/public/' . $document->file))) {
        unlink(storage_path('app/public/' . $document->file));
    }

    $document->delete();

    return response()->json([
        'message' => 'Document deleted successfully'
    ]);
}

 public function updateStatus(Request $request, Document $document)
    {
        // Validate the new status
        $request->validate([
            'status' => 'required|in:Pending,Verified,Rejected',
        ]);

        // Update the document
        $document->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Document status updated successfully',
            'document' => $document,
        ]);
    }

    public function download(Document $document)
{
    $filePath = storage_path('app/public/' . $document->file);

    if (!file_exists($filePath)) {
        return response()->json(['message' => 'File not found'], 404);
    }

    return response()->download($filePath, $document->name . '.' . $document->type);
}
}