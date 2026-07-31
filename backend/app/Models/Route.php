<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Route extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'origin', 'destination', 'stops',
        'distance_km', 'estimated_duration_minutes', 'is_active',
    ];

    protected $casts = [
        'stops' => 'array',
        'is_active' => 'boolean',
    ];

    public function trips() { return $this->hasMany(Trip::class); }
}
