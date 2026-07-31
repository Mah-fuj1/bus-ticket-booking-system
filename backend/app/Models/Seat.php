<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Seat extends Model
{
    protected $fillable = ['trip_id', 'seat_number', 'status', 'price', 'locked_until', 'locked_by'];

    protected $casts = [
        'locked_until' => 'datetime',
    ];

    public function trip() { return $this->belongsTo(Trip::class); }
    public function tickets() { return $this->belongsToMany(Ticket::class); }
    public function locker() { return $this->belongsTo(User::class, 'locked_by'); }
}
