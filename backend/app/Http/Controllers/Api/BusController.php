<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Bus;
use Illuminate\Http\Request;

class BusController extends Controller
{
    private function checkAccess(Request $request, Bus $bus)
    {
        $user = $request->user();
        if ($user && $user->operator_id && $bus->operator_id !== $user->operator_id) {
            abort(403, 'Unauthorized access to this bus.');
        }
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $query = Bus::latest();
        if ($user && $user->operator_id) {
            $query->where('operator_id', $user->operator_id);
        }
        return response()->json($query->paginate(15));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'registration'  => 'required|string|unique:buses',
            'name'          => 'required|string|max:100',
            'type'          => 'required|in:AC,Non-AC',
            'seat_capacity' => 'required|integer|min:1',
            'seat_rows'     => 'required|integer|min:1',
            'seats_per_row' => 'required|integer|min:1',
            'status'        => 'sometimes|in:active,maintenance,retired',
            'notes'         => 'nullable|string',
        ]);

        $user = $request->user();
        if ($user && $user->operator_id) {
            $data['operator_id'] = $user->operator_id;
        }

        return response()->json(Bus::create($data), 201);
    }

    public function show(Request $request, Bus $bus)
    {
        $this->checkAccess($request, $bus);
        return response()->json($bus->load('trips'));
    }

    public function update(Request $request, Bus $bus)
    {
        $this->checkAccess($request, $bus);
        $data = $request->validate([
            'registration'  => 'sometimes|string|unique:buses,registration,' . $bus->id,
            'name'          => 'sometimes|string|max:100',
            'type'          => 'sometimes|in:AC,Non-AC',
            'seat_capacity' => 'sometimes|integer|min:1',
            'seat_rows'     => 'sometimes|integer|min:1',
            'seats_per_row' => 'sometimes|integer|min:1',
            'status'        => 'sometimes|in:active,maintenance,retired',
            'notes'         => 'nullable|string',
        ]);

        $bus->update($data);
        return response()->json($bus);
    }

    public function destroy(Request $request, Bus $bus)
    {
        $this->checkAccess($request, $bus);
        $bus->delete();
        return response()->json(null, 204);
    }

    public function all(Request $request)
    {
        $user = $request->user();
        $query = Bus::where('status', 'active');
        if ($user && $user->operator_id) {
            $query->where('operator_id', $user->operator_id);
        }
        return response()->json($query->get(['id', 'name', 'registration', 'type']));
    }
}
