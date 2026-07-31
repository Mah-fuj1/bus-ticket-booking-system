<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Trip;
use App\Models\Seat;
use Illuminate\Http\Request;
use Carbon\Carbon;

class TripController extends Controller
{
    private function checkAccess(Request $request, Trip $trip)
    {
        $user = $request->user();
        if ($user && $user->operator_id && $trip->bus->operator_id !== $user->operator_id) {
            abort(403, 'Unauthorized access to this trip.');
        }
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $query = Trip::with(['bus', 'route'])
            ->when($request->status, fn($q, $s) => $q->where('status', $s))
            ->when($request->date, fn($q, $d) => $q->whereDate('departure_at', $d))
            ->when($user && $user->operator_id, fn($q) => $q->whereHas('bus', fn($bq) => $bq->where('operator_id', $user->operator_id)));

        return response()->json($query->latest('departure_at')->paginate(15));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'bus_id'        => 'required|exists:buses,id',
            'route_id'      => 'required|exists:routes,id',
            'departure_at'  => 'required|date|after:now',
            'arrival_at'    => 'nullable|date|after:departure_at',
            'base_fare'     => 'required|numeric|min:0',
            'driver_name'   => 'nullable|string|max:100',
            'driver_phone'  => 'nullable|string|max:20',
        ]);

        $user = $request->user();
        if ($user && $user->operator_id) {
            $bus = \App\Models\Bus::findOrFail($data['bus_id']);
            if ($bus->operator_id !== $user->operator_id) {
                abort(403, 'You can only create trips for your own buses.');
            }
        }

        $trip = Trip::create($data);
        $this->generateSeatMap($trip);

        return response()->json($trip->load(['bus', 'route']), 201);
    }

    public function show(Request $request, Trip $trip)
    {
        $this->checkAccess($request, $trip);
        return response()->json($trip->load(['bus', 'route', 'seats']));
    }

    public function update(Request $request, Trip $trip)
    {
        $this->checkAccess($request, $trip);
        $data = $request->validate([
            'bus_id'       => 'sometimes|exists:buses,id',
            'route_id'     => 'sometimes|exists:routes,id',
            'departure_at' => 'sometimes|date',
            'arrival_at'   => 'nullable|date',
            'base_fare'    => 'sometimes|numeric|min:0',
            'status'       => 'sometimes|in:scheduled,boarding,departed,completed,cancelled',
            'driver_name'  => 'nullable|string|max:100',
            'driver_phone' => 'nullable|string|max:20',
        ]);

        $user = $request->user();
        if ($user && $user->operator_id && isset($data['bus_id'])) {
            $bus = \App\Models\Bus::findOrFail($data['bus_id']);
            if ($bus->operator_id !== $user->operator_id) {
                abort(403, 'You can only assign your own buses.');
            }
        }

        $trip->update($data);
        return response()->json($trip->load(['bus', 'route']));
    }

    public function destroy(Request $request, Trip $trip)
    {
        $this->checkAccess($request, $trip);
        $trip->delete();
        return response()->json(null, 204);
    }

    public function search(Request $request)
    {
        $request->validate([
            'origin'      => 'required|string',
            'destination' => 'required|string',
            'date'        => 'required|date',
        ]);

        $trips = Trip::with(['bus', 'route'])
            ->whereHas('route', fn($q) => $q
                ->where('origin', 'like', '%' . $request->origin . '%')
                ->where('destination', 'like', '%' . $request->destination . '%')
            )
            ->whereDate('departure_at', $request->date)
            ->where('status', 'scheduled')
            ->get()
            ->map(function ($trip) {
                $total = $trip->seats->count();
                $available = $trip->seats->filter(function($s) {
                    return $s->status === 'available' && 
                           (!$s->locked_until || $s->locked_until->isPast());
                })->count();
                return array_merge($trip->toArray(), [
                    'available_seats' => $available,
                    'total_seats'     => $total,
                ]);
            });

        return response()->json($trips);
    }

    public function seats(Request $request, Trip $trip)
    {
        $userId = auth('sanctum')->id();
        $seats = $trip->seats()->orderBy('seat_number')->get()->map(function($seat) use ($userId) {
            if ($seat->status === 'available' && 
                $seat->locked_until && 
                !$seat->locked_until->isPast() && 
                $seat->locked_by !== $userId) {
                $seat->status = 'locked';
            }
            return $seat;
        });
        
        return response()->json([
            'trip'  => $trip->load(['bus', 'route']),
            'seats' => $seats,
        ]);
    }

    public function updateGps(Request $request, Trip $trip)
    {
        $data = $request->validate([
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
        ]);

        $trip->update([
            'gps_coordinates' => [
                'lat'        => $data['lat'],
                'lng'        => $data['lng'],
                'updated_at' => now()->toIso8601String(),
            ],
        ]);

        return response()->json(['message' => 'GPS updated.', 'gps' => $trip->gps_coordinates]);
    }

    private function generateSeatMap(Trip $trip): void
    {
        $bus = $trip->bus;
        $rows = $bus->seat_rows;
        $perRow = $bus->seats_per_row;
        $letters = range('A', 'Z');
        $seats = [];

        for ($r = 0; $r < $rows; $r++) {
            for ($c = 1; $c <= $perRow; $c++) {
                $seats[] = [
                    'trip_id'     => $trip->id,
                    'seat_number' => $letters[$r] . $c,
                    'status'      => 'available',
                    'price'       => $trip->base_fare,
                    'created_at'  => now(),
                    'updated_at'  => now(),
                ];
            }
        }

        Seat::insert($seats);
    }
}
