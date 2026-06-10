<?php

namespace Tests\Feature;

use App\Models\Availability;
use App\Models\Terrain;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Laravel\Sanctum\Sanctum;

class ReservationTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_cannot_reserve_outside_availability_hours()
    {
        $user = User::factory()->create(['role' => 'user']);
        $terrain = Terrain::create([
            'nom' => 'Test Terrain',
            'localisation' => 'Test Localisation',
            'prix_heure' => 10,
        ]);

        // Open only from 08:00 to 10:00 on Mondays
        Availability::create([
            'terrain_id' => $terrain->id,
            'jour_semaine' => 'Lundi',
            'heure_ouverture' => '08:00:00',
            'heure_fermeture' => '10:00:00',
        ]);

        Sanctum::actingAs($user);

        // Try to book on a Monday (e.g., 2026-06-08 is a Monday) at 11:00
        $response = $this->postJson('/api/reservations', [
            'terrain_id' => $terrain->id,
            'date_match' => '2026-06-08',
            'heure_debut' => '11:00:00',
            'heure_fin' => '12:00:00',
        ]);

        $response->assertStatus(422); // Or 400/403, depends on implementation. I'll aim for a validation error.
        $response->assertJsonFragment(['message' => 'Le terrain n\'est pas disponible à cette heure.']);
    }

    public function test_user_cannot_reserve_on_a_closed_day()
    {
        $user = User::factory()->create(['role' => 'user']);
        $terrain = Terrain::create([
            'nom' => 'Test Terrain',
            'localisation' => 'Test Localisation',
            'prix_heure' => 10,
        ]);

        // Open only on Mondays
        Availability::create([
            'terrain_id' => $terrain->id,
            'jour_semaine' => 'Lundi',
            'heure_ouverture' => '08:00:00',
            'heure_fermeture' => '22:00:00',
        ]);

        Sanctum::actingAs($user);

        // Try to book on a Tuesday (2026-06-09)
        $response = $this->postJson('/api/reservations', [
            'terrain_id' => $terrain->id,
            'date_match' => '2026-06-09',
            'heure_debut' => '10:00:00',
            'heure_fin' => '11:00:00',
        ]);

        $response->assertStatus(422);
    }
}
