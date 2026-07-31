<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CancellationRequest;
use App\Models\Ticket;
use App\Models\Seat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CancellationController extends Controller
{
    public function index(Request $request)
    {
        $query = CancellationRequest::with(['ticket.trip.route', 'ticket.seats', 'requester', 'reviewer']);

        if ($request->status) {
            $query->where('status', $request->status);
        }

        return response()->json($query->latest()->paginate(15));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'ticket_id' => 'required|exists:tickets,id',
            'reason'    => 'required|string|max:500',
        ]);

        $ticket = Ticket::find($data['ticket_id']);

        if ($ticket->status === 'cancelled') {
            return response()->json(['message' => 'This ticket is already cancelled.'], 422);
        }

        if ($ticket->status === 'boarded') {
            return response()->json(['message' => 'Cannot cancel a ticket that has already been used for boarding.'], 422);
        }

        // Check if departure is in the future
        if ($ticket->trip->departure_at->isPast()) {
            return response()->json(['message' => 'Cannot cancel a ticket after departure.'], 422);
        }

        // Check for existing pending request
        $existing = CancellationRequest::where('ticket_id', $ticket->id)
            ->where('status', 'pending')->first();

        if ($existing) {
            return response()->json(['message' => 'A cancellation request is already pending for this ticket.'], 422);
        }

        $request = CancellationRequest::create([
            'ticket_id'     => $ticket->id,
            'requested_by'  => request()->user()->id,
            'reason'        => $data['reason'],
            'refund_amount' => $ticket->price,
        ]);

        return response()->json($request->load(['ticket', 'requester']), 201);
    }

    public function approve(Request $request, CancellationRequest $cancellation)
    {
        $data = $request->validate([
            'refund_amount' => 'sometimes|numeric|min:0',
            'admin_notes'   => 'nullable|string',
        ]);

        if ($cancellation->status !== 'pending') {
            return response()->json(['message' => 'This request has already been processed.'], 422);
        }

        return DB::transaction(function () use ($cancellation, $data, $request) {
            $cancellation->update([
                'status'        => 'approved',
                'reviewed_by'   => $request->user()->id,
                'refund_amount' => $data['refund_amount'] ?? $cancellation->refund_amount,
                'admin_notes'   => $data['admin_notes'] ?? null,
                'reviewed_at'   => now(),
            ]);

            // Update ticket status
            $ticket = $cancellation->ticket;
            $ticket->update(['status' => 'cancelled', 'payment_status' => 'refunded']);

            // Release the seats
            foreach ($ticket->seats as $seat) {
                $seat->update(['status' => 'available']);
            }

            return response()->json($cancellation->load(['ticket.seats', 'requester', 'reviewer']));
        });
    }

    public function reject(Request $request, CancellationRequest $cancellation)
    {
        $data = $request->validate([
            'admin_notes' => 'required|string',
        ]);

        if ($cancellation->status !== 'pending') {
            return response()->json(['message' => 'This request has already been processed.'], 422);
        }

        $cancellation->update([
            'status'      => 'rejected',
            'reviewed_by' => $request->user()->id,
            'admin_notes' => $data['admin_notes'],
            'reviewed_at' => now(),
        ]);

        return response()->json($cancellation->load(['ticket', 'requester', 'reviewer']));
    }
}
