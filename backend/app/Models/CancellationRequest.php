<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CancellationRequest extends Model
{
    protected $fillable = [
        'ticket_id', 'requested_by', 'reviewed_by',
        'reason', 'status', 'refund_amount', 'admin_notes', 'reviewed_at',
    ];

    protected $casts = [
        'reviewed_at' => 'datetime',
        'refund_amount' => 'decimal:2',
    ];

    public function ticket() { return $this->belongsTo(Ticket::class); }
    public function requester() { return $this->belongsTo(User::class, 'requested_by'); }
    public function reviewer() { return $this->belongsTo(User::class, 'reviewed_by'); }
}
