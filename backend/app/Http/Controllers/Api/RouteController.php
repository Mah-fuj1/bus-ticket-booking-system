<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Route;
use Illuminate\Http\Request;

class RouteController extends Controller
{
    public function index()
    {
        return response()->json(Route::latest()->paginate(15));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'                       => 'required|string|max:150',
            'origin'                     => 'required|string|max:100',
            'destination'                => 'required|string|max:100',
            'stops'                      => 'nullable|array',
            'stops.*'                    => 'string',
            'distance_km'                => 'nullable|integer',
            'estimated_duration_minutes' => 'nullable|integer',
            'is_active'                  => 'sometimes|boolean',
        ]);

        return response()->json(Route::create($data), 201);
    }

    public function show(Route $route)
    {
        return response()->json($route->load('trips'));
    }

    public function update(Request $request, Route $route)
    {
        $data = $request->validate([
            'name'                       => 'sometimes|string|max:150',
            'origin'                     => 'sometimes|string|max:100',
            'destination'                => 'sometimes|string|max:100',
            'stops'                      => 'nullable|array',
            'distance_km'                => 'nullable|integer',
            'estimated_duration_minutes' => 'nullable|integer',
            'is_active'                  => 'sometimes|boolean',
        ]);

        $route->update($data);
        return response()->json($route);
    }

    public function destroy(Route $route)
    {
        $route->delete();
        return response()->json(null, 204);
    }

    public function all()
    {
        return response()->json(
            Route::where('is_active', true)
                ->get(['id', 'name', 'origin', 'destination'])
        );
    }
}
