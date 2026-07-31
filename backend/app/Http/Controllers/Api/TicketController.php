<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use App\Models\Seat;
use App\Models\Trip;
use App\Mail\TicketConfirmationMail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\SvgWriter;

class TicketController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Ticket::with(['trip.route', 'trip.bus', 'seats', 'passenger', 'seller']);

        if ($user->isPassenger()) {
            $query->where('passenger_id', $user->id);
        } else if ($user->operator_id) {
            $query->whereHas('trip.bus', fn($q) => $q->where('operator_id', $user->operator_id));
        }

        return response()->json($query->latest()->paginate(15));
    }

    public function lockSeats(Request $request)
    {
        $data = $request->validate([
            'trip_id'    => 'required|exists:trips,id',
            'seat_ids'   => 'required|array|min:1|max:4',
            'seat_ids.*' => 'exists:seats,id',
        ]);

        $user = $request->user();
        $seats = Seat::whereIn('id', $data['seat_ids'])
                     ->where('trip_id', $data['trip_id'])
                     ->lockForUpdate()
                     ->get();

        if ($seats->count() !== count($data['seat_ids'])) {
            return response()->json(['message' => 'Invalid seats selected.'], 422);
        }

        DB::beginTransaction();
        try {
            foreach ($seats as $seat) {
                $isAvailable = $seat->status === 'available' && 
                               (!$seat->locked_until || 
                                $seat->locked_until->isPast() || 
                                $seat->locked_by === $user->id);

                if (!$isAvailable) {
                    throw new \Exception("Seat {$seat->seat_number} is already locked or booked.");
                }

                $seat->update([
                    'locked_until' => now()->addMinutes(10),
                    'locked_by'    => $user->id,
                ]);
            }
            DB::commit();
            return response()->json(['message' => 'Seats locked successfully for 10 minutes.']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'trip_id'          => 'required|exists:trips,id',
            'seat_ids'         => 'required|array|min:1|max:4',
            'seat_ids.*'       => 'exists:seats,id',
            'passenger_name'   => 'required|string|max:100',
            'passenger_phone'  => 'nullable|string|max:20',
            'passenger_email'  => 'nullable|email|max:100',
            'payment_method'   => 'required|in:cash,bkash,card,online',
            'transaction_id'   => 'nullable|string',
            'passenger_id'     => 'nullable|exists:users,id',
        ]);

        $trip = Trip::find($data['trip_id']);
        $user = $request->user();

        $passengerId = $data['passenger_id'] ?? $user->id;
        $existingSeatsCount = Ticket::where('trip_id', $data['trip_id'])
                                      ->where('passenger_id', $passengerId)
                                      ->whereIn('status', ['active', 'boarded'])
                                      ->withCount('seats')
                                      ->get()
                                      ->sum('seats_count');

        if ($existingSeatsCount + count($data['seat_ids']) > 4) {
            return response()->json(['message' => 'A single user can purchase a maximum of 4 tickets per trip.'], 422);
        }

        try {
            $createdTicket = DB::transaction(function () use ($data, $trip, $user) {
                $qrToken = Str::uuid()->toString();
                $ticketNumber = 'BT-' . strtoupper(Str::random(8));

                $qrCode = new QrCode($qrToken);
                $writer  = new SvgWriter();
                $qrSvg   = $writer->write($qrCode)->getString();

                $totalPrice = 0;
                $seatsToAttach = [];

                foreach ($data['seat_ids'] as $seatId) {
                    $seat = Seat::lockForUpdate()->find($seatId);

                    $isAvailable = $seat->status === 'available' && 
                                   (!$seat->locked_until || 
                                    $seat->locked_until->isPast() || 
                                    $seat->locked_by === $user->id);

                    if (!$isAvailable) {
                        throw new \Exception("Seat {$seat->seat_number} is no longer available.");
                    }

                    $seat->update([
                        'status' => 'booked',
                        'locked_until' => null,
                        'locked_by' => null,
                    ]);
                    $seatsToAttach[] = $seat->id;
                    $totalPrice += $seat->price ?? $trip->base_fare;
                }

                $ticket = Ticket::create([
                    'ticket_number'   => $ticketNumber,
                    'trip_id'         => $data['trip_id'],
                    'passenger_id'    => $data['passenger_id'] ?? $user->id,
                    'sold_by'         => $user->isStaff() ? $user->id : null,
                    'passenger_name'  => $data['passenger_name'],
                    'passenger_phone' => $data['passenger_phone'] ?? null,
                    'passenger_email' => $data['passenger_email'] ?? null,
                    'price'           => $totalPrice,
                    'status'          => 'active',
                    'qr_code'         => $qrSvg,
                    'qr_token'        => $qrToken,
                    'payment_method'  => $data['payment_method'],
                    'payment_status'  => in_array($data['payment_method'], ['cash', 'card']) ? 'paid' : 'pending',
                    'transaction_id'  => $data['transaction_id'] ?? null,
                ]);

                $ticket->seats()->attach($seatsToAttach);
                $ticket->load(['trip.route', 'trip.bus', 'seats']);

                // Send email
                if (!empty($data['passenger_email'])) {
                    try {
                        Mail::to($ticket->passenger_email)->send(new TicketConfirmationMail($ticket));
                    } catch (\Exception $e) {
                        \Log::warning('Failed to send ticket email: ' . $e->getMessage());
                    }
                }

                return $ticket;
            });

            return response()->json($createdTicket, 201);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }

    public function show(Request $request, Ticket $ticket)
    {
        $user = $request->user();
        $ticket->load(['trip.route', 'trip.bus', 'seats', 'passenger', 'seller']);
        
        if ($user && $user->operator_id && $ticket->trip->bus->operator_id !== $user->operator_id) {
            abort(403, 'Unauthorized access to this ticket.');
        }

        return response()->json($ticket);
    }

    public function scanQr(Request $request)
    {
        $request->validate(['qr_token' => 'required|string']);

        $ticket = Ticket::where('qr_token', $request->qr_token)
            ->with(['trip.route', 'trip.bus', 'seats', 'passenger'])
            ->first();

        if (!$ticket) {
            return response()->json([
                'valid'   => false,
                'message' => 'Invalid QR code. Ticket not found.',
                'alert'   => 'danger',
            ], 404);
        }

        $user = $request->user();
        if ($user && $user->operator_id && $ticket->trip->bus->operator_id !== $user->operator_id) {
            return response()->json([
                'valid'   => false,
                'message' => 'Unauthorized: Ticket belongs to a different operator.',
                'alert'   => 'danger',
            ], 403);
        }

        if ($ticket->status === 'cancelled') {
            return response()->json([
                'valid'   => false,
                'message' => 'This ticket has been cancelled.',
                'alert'   => 'danger',
                'ticket'  => $ticket,
            ], 422);
        }

        if ($ticket->status === 'boarded') {
            return response()->json([
                'valid'   => false,
                'message' => 'Ticket already used! Passenger already boarded.',
                'alert'   => 'warning',
                'ticket'  => $ticket,
            ], 422);
        }

        $ticket->update(['status' => 'boarded', 'boarded_at' => now()]);

        return response()->json([
            'valid'   => true,
            'message' => 'Boarding confirmed! Welcome aboard.',
            'alert'   => 'success',
            'ticket'  => $ticket,
        ]);
    }

    public function myTickets(Request $request)
    {
        $tickets = Ticket::with(['trip.route', 'trip.bus', 'seats'])
            ->where('passenger_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($tickets);
    }
}
