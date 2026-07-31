<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    protected $fillable = [
        'ticket_number', 'trip_id', 'passenger_id', 'sold_by',
        'passenger_name', 'passenger_phone', 'passenger_email',
        'price', 'status', 'qr_code', 'qr_token',
        'payment_method', 'payment_status', 'transaction_id', 'boarded_at',
    ];

    protected $casts = [
        'boarded_at' => 'datetime',
        'price' => 'decimal:2',
    ];

    public function trip() { return $this->belongsTo(Trip::class); }
    public function seats() { return $this->belongsToMany(Seat::class); }
    public function passenger() { return $this->belongsTo(User::class, 'passenger_id'); }
    public function seller() { return $this->belongsTo(User::class, 'sold_by'); }
    public function cancellationRequest() { return $this->hasOne(CancellationRequest::class); }
}
