<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Expense extends Model
{
    protected $fillable = [
        'trip_id', 'recorded_by', 'category', 'amount', 'notes', 'expense_date',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'expense_date' => 'date',
    ];

    public function trip() { return $this->belongsTo(Trip::class); }
    public function recorder() { return $this->belongsTo(User::class, 'recorded_by'); }
}
