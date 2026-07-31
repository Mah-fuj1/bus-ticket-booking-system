<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Bus extends Model
{
    use HasFactory;

    protected $fillable = [
        'registration', 'name', 'type', 'seat_capacity',
        'seat_rows', 'seats_per_row', 'status', 'notes', 'operator_id'
    ];

    public function operator() { return $this->belongsTo(Operator::class); }

    public function trips() { return $this->hasMany(Trip::class); }
}
