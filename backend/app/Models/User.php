<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name', 'email', 'password', 'role', 'phone', 'is_active', 'operator_id',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
    ];

    public function tickets() { return $this->hasMany(Ticket::class, 'passenger_id'); }
    public function soldTickets() { return $this->hasMany(Ticket::class, 'sold_by'); }
    public function cancellationRequests() { return $this->hasMany(CancellationRequest::class, 'requested_by'); }
    public function operator() { return $this->belongsTo(Operator::class); }

    public function isSuperAdmin(): bool { return $this->role === 'super_admin'; }
    public function isAdmin(): bool { return $this->role === 'admin'; }
    public function isReceptionist(): bool { return $this->role === 'receptionist'; }
    public function isPassenger(): bool { return $this->role === 'passenger'; }
    public function isStaff(): bool { return in_array($this->role, ['super_admin', 'admin', 'receptionist']); }
}
