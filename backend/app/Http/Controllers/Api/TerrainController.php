<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Terrain;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class TerrainController extends Controller
{
    public function index()
    {
        return response()->json(Terrain::with('availabilities')->get());
    }

    public function store(Request $request)
    {
        // Admin only check should be in middleware or here
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:255',
            'localisation' => 'required|string|max:255',
            'description' => 'nullable|string',
            'prix_heure' => 'required|numeric|min:0',
            'image_url' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $terrain = Terrain::create($request->all());

        // Create default availabilities
        $days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
        foreach ($days as $day) {
            \App\Models\Availability::create([
                'terrain_id' => $terrain->id,
                'jour_semaine' => $day,
                'heure_ouverture' => '08:00:00',
                'heure_fermeture' => '22:00:00',
            ]);
        }

        return response()->json($terrain->load('availabilities'), 201);
    }

    public function show($id)
    {
        $terrain = Terrain::with('availabilities')->find($id);

        if (!$terrain) {
            return response()->json(['message' => 'Terrain not found'], 404);
        }

        return response()->json($terrain);
    }

    public function update(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $terrain = Terrain::find($id);

        if (!$terrain) {
            return response()->json(['message' => 'Terrain not found'], 404);
        }

        $terrain->update($request->all());

        return response()->json($terrain);
    }

    public function destroy(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $terrain = Terrain::find($id);

        if (!$terrain) {
            return response()->json(['message' => 'Terrain not found'], 404);
        }

        $terrain->delete();

        return response()->json(['message' => 'Terrain deleted']);
    }
}
