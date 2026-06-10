<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Terrain;
use App\Models\Availability;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Admin
        User::create([
            'name' => 'Admin User',
            'email' => 'admin@foot.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // Create Regular User
        User::create([
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => Hash::make('password'),
            'role' => 'user',
        ]);

        // Create Pitches
        $pitch1 = Terrain::create([
            'nom' => 'Camp Nou Synthetic',
            'localisation' => 'Barcelona, District 5',
            'description' => 'A high-quality synthetic pitch perfect for 5-a-side matches.',
            'prix_heure' => 50.00,
            'image_url' => 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=800'
        ]);

        $pitch2 = Terrain::create([
            'nom' => 'Wembley Grass',
            'localisation' => 'London, Wembley Park',
            'description' => 'Real grass pitch for the professional feel.',
            'prix_heure' => 75.00,
            'image_url' => 'https://images.unsplash.com/photo-1556056504-5c7696c4c28d?auto=format&fit=crop&q=80&w=800'
        ]);

        $pitch3 = Terrain::create([
            'nom' => 'Anfield Indoor',
            'localisation' => 'Liverpool, Anfield Road',
            'description' => 'Indoor facility for all-weather football.',
            'prix_heure' => 60.00,
            'image_url' => 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&q=80&w=800'
        ]);

        // Create Availabilities
        $days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
        foreach ([$pitch1, $pitch2, $pitch3] as $pitch) {
            foreach ($days as $day) {
                Availability::create([
                    'terrain_id' => $pitch->id,
                    'jour_semaine' => $day,
                    'heure_ouverture' => '08:00:00',
                    'heure_fermeture' => '22:00:00',
                ]);
            }
        }
    }
}
