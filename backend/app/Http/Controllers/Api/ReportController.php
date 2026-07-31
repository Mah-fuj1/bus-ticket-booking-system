<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use App\Models\Trip;
use App\Models\User;
use App\Models\Bus;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function dashboard(Request $request)
    {
        $today = Carbon::today();
        $user = $request->user();

        $ticketQuery = Ticket::query();
        $tripQuery = Trip::query();
        $busQuery = Bus::query();
        
        if ($user && $user->operator_id) {
            $ticketQuery->whereHas('trip.bus', fn($q) => $q->where('operator_id', $user->operator_id));
            $tripQuery->whereHas('bus', fn($q) => $q->where('operator_id', $user->operator_id));
            $busQuery->where('operator_id', $user->operator_id);
        }

        return response()->json([
            'total_revenue'    => (clone $ticketQuery)->where('payment_status', 'paid')->sum('price'),
            'today_revenue'    => (clone $ticketQuery)->where('payment_status', 'paid')->whereDate('created_at', $today)->sum('price'),
            'total_tickets'    => (clone $ticketQuery)->count(),
            'today_tickets'    => (clone $ticketQuery)->whereDate('created_at', $today)->count(),
            'active_trips'     => (clone $tripQuery)->whereIn('status', ['scheduled', 'boarding', 'departed'])->count(),
            'total_buses'      => (clone $busQuery)->where('status', 'active')->count(),
            'total_passengers' => User::where('role', 'passenger')->count(),
            'pending_cancellations' => \App\Models\CancellationRequest::where('status', 'pending')->count(),
        ]);
    }

    public function revenue(Request $request)
    {
        $request->validate([
            'period' => 'sometimes|in:week,month,year',
        ]);

        $period = $request->period ?? 'month';
        $user = $request->user();
        
        $query = Ticket::where('payment_status', 'paid');
        if ($user && $user->operator_id) {
            $query->whereHas('trip.bus', fn($q) => $q->where('operator_id', $user->operator_id));
        }

        $data = [];

        if ($period === 'week') {
            $data = (clone $query)->where('created_at', '>=', now()->subDays(7))
                ->groupBy(DB::raw('DATE(created_at)'))
                ->selectRaw('DATE(created_at) as date, SUM(price) as revenue, COUNT(*) as tickets')
                ->orderBy('date')
                ->get();
        } elseif ($period === 'month') {
            $data = (clone $query)->where('created_at', '>=', now()->subDays(30))
                ->groupBy(DB::raw('DATE(created_at)'))
                ->selectRaw('DATE(created_at) as date, SUM(price) as revenue, COUNT(*) as tickets')
                ->orderBy('date')
                ->get();
        } else {
            $data = (clone $query)->where('created_at', '>=', now()->subMonths(12))
                ->groupBy(DB::raw('YEAR(created_at), MONTH(created_at)'))
                ->selectRaw('YEAR(created_at) as year, MONTH(created_at) as month, SUM(price) as revenue, COUNT(*) as tickets')
                ->orderByRaw('year, month')
                ->get();
        }

        return response()->json($data);
    }

    public function tripProfitability(Request $request)
    {
        $user = $request->user();
        $query = Trip::with(['route', 'bus'])
            ->withCount(['tickets as booked_count' => fn($q) => $q->where('payment_status', 'paid')])
            ->withSum(['tickets as total_revenue' => fn($q) => $q->where('payment_status', 'paid')], 'price')
            ->withSum('expenses as total_expenses', 'amount')
            ->withCount('seats as total_seats')
            ->withCount(['seats as booked_seats' => fn($q) => $q->where('status', 'booked')])
            ->latest('departure_at')
            ->limit(20);

        if ($user && $user->operator_id) {
            $query->whereHas('bus', fn($q) => $q->where('operator_id', $user->operator_id));
        }

        $trips = $query->get()
            ->map(fn($trip) => [
                'id'            => $trip->id,
                'route'         => $trip->route->name ?? '',
                'bus'           => $trip->bus->name ?? '',
                'departure_at'  => $trip->departure_at,
                'revenue'       => $trip->total_revenue ?? 0,
                'expenses'      => $trip->total_expenses ?? 0,
                'profit'        => ($trip->total_revenue ?? 0) - ($trip->total_expenses ?? 0),
                'occupancy'     => $trip->total_seats > 0 ? round((($trip->booked_seats ?? 0) / $trip->total_seats) * 100, 1) : 0,
                'booked'        => $trip->booked_count,
            ]);

        return response()->json($trips);
    }
}
