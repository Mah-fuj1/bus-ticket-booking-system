<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Trip extends Model
{
    use HasFactory;

    protected $fillable = [
        'bus_id', 'route_id', 'departure_at', 'arrival_at',
        'base_fare', 'status', 'driver_name', 'driver_phone', 'gps_coordinates',
    ];

    protected $casts = [
        'departure_at' => 'datetime',
        'arrival_at' => 'datetime',
        'gps_coordinates' => 'array',
        'base_fare' => 'decimal:2',
    ];

    public function bus() { return $this->belongsTo(Bus::class); }
    public function route() { return $this->belongsTo(Route::class); }
    public function seats() { return $this->hasMany(Seat::class); }
    public function tickets() { return $this->hasMany(Ticket::class); }
    public function expenses() { return $this->hasMany(Expense::class); }

    public function getTotalRevenueAttribute(): float
    {
        return $this->tickets()->where('payment_status', 'paid')->sum('price');
    }

    public function getTotalExpensesAttribute(): float
    {
        return $this->expenses()->sum('amount');
    }

    public function getProfitAttribute(): float
    {
        return $this->total_revenue - $this->total_expenses;
    }

    public function getOccupancyRateAttribute(): float
    {
        $total = $this->seats()->count();
        if ($total === 0) return 0;
        $booked = $this->seats()->where('status', 'booked')->count();
        return round(($booked / $total) * 100, 1);
    }
}
