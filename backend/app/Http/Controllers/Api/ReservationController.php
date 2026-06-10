<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\Terrain;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ReservationController extends Controller
{
    public function index(Request $request)
    {
        if ($request->user()->role === 'admin') {
            return response()->json(Reservation::with(['user', 'terrain'])->get());
        }

        return response()->json(Reservation::with('terrain')->where('user_id', $request->user()->id)->get());
    }

    public function store(Request $request)
    {
        if ($request->user()->role === 'admin') {
            return response()->json(['message' => 'Les administrateurs ne peuvent pas effectuer de réservations.'], 403);
        }

        $validator = Validator::make($request->all(), [
            'terrain_id' => 'required|exists:terrains,id',
            'date_match' => 'required|date|after_or_equal:today',
            'heure_debut' => 'required',
            'heure_fin' => 'required|after:heure_debut',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        // Check if terrain is available at this time/day
        $date = \Carbon\Carbon::parse($request->date_match);
        $daysMap = [
            0 => 'Dimanche',
            1 => 'Lundi',
            2 => 'Mardi',
            3 => 'Mercredi',
            4 => 'Jeudi',
            5 => 'Vendredi',
            6 => 'Samedi',
        ];
        $jour_semaine = $daysMap[$date->dayOfWeek];

        $availability = \App\Models\Availability::where('terrain_id', $request->terrain_id)
            ->where('jour_semaine', $jour_semaine)
            ->first();

        if (!$availability) {
            return response()->json(['message' => 'Le terrain n\'est pas disponible ce jour-là.'], 422);
        }

        if ($request->heure_debut < $availability->heure_ouverture || $request->heure_fin > $availability->heure_fermeture) {
            return response()->json(['message' => 'Le terrain n\'est pas disponible à cette heure.'], 422);
        }

        // Check for overlapping reservations
        $overlap = Reservation::where('terrain_id', $request->terrain_id)
            ->where('date_match', $request->date_match)
            ->where(function ($query) use ($request) {
                $query->where(function ($q) use ($request) {
                    $q->where('heure_debut', '>=', $request->heure_debut)
                        ->where('heure_debut', '<', $request->heure_fin);
                })->orWhere(function ($q) use ($request) {
                    $q->where('heure_fin', '>', $request->heure_debut)
                        ->where('heure_fin', '<=', $request->heure_fin);
                })->orWhere(function ($q) use ($request) {
                    $q->where('heure_debut', '<=', $request->heure_debut)
                        ->where('heure_fin', '>=', $request->heure_fin);
                });
            })
            ->where('statut', '!=', 'canceled')
            ->exists();

        if ($overlap) {
            return response()->json(['message' => 'This slot is already booked'], 409);
        }

        $reservation = Reservation::create([
            'user_id' => $request->user()->id,
            'terrain_id' => $request->terrain_id,
            'date_match' => $request->date_match,
            'heure_debut' => $request->heure_debut,
            'heure_fin' => $request->heure_fin,
            'statut' => 'pending',
        ]);

        return response()->json($reservation, 201);
    }

    public function update(Request $request, $id)
    {
        $reservation = Reservation::find($id);

        if (!$reservation) {
            return response()->json(['message' => 'Reservation not found'], 404);
        }

        // Only admin or owner can update
        if ($request->user()->role !== 'admin' && $request->user()->id !== $reservation->user_id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Admins can change status, users can only cancel
        if ($request->user()->role === 'admin') {
            $reservation->update($request->only('statut'));
        } else {
            if ($request->statut === 'canceled') {
                $reservation->update(['statut' => 'canceled']);
            }
        }

        return response()->json($reservation);
    }
}
