<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Level;
use Illuminate\Http\Request;

class LevelController extends Controller
{
    public function index()
    {
        $levels = Level::withCount('items')->get();
        
        return response()->json([
            'success' => true,
            'data' => $levels
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string'
        ]);

        $level = Level::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Level created successfully',
            'data' => $level
        ], 201);
    }

    public function show($id)
    {
        $level = Level::with('items')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $level
        ]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string'
        ]);

        $level = Level::findOrFail($id);
        $level->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Level updated successfully',
            'data' => $level
        ]);
    }

    public function destroy($id)
    {
        $level = Level::findOrFail($id);
        $level->delete();

        return response()->json([
            'success' => true,
            'message' => 'Level deleted successfully'
        ]);
    }
}
