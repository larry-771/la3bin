<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Availability extends Model
{
    use HasFactory;

    protected $fillable = [
        'terrain_id',
        'jour_semaine',
        'heure_ouverture',
        'heure_fermeture',
    ];

    public function terrain()
    {
        return $this->belongsTo(Terrain::class);
    }
}
