<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\Trip;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    public function index(Trip $trip)
    {
        $expenses = $trip->expenses()->with('recorder')->latest()->get();

        return response()->json([
            'expenses'       => $expenses,
            'total_expenses' => $expenses->sum('amount'),
            'total_revenue'  => $trip->total_revenue,
            'profit'         => $trip->profit,
            'occupancy_rate' => $trip->occupancy_rate,
        ]);
    }

    public function store(Request $request, Trip $trip)
    {
        $data = $request->validate([
            'category'     => 'required|in:fuel,toll,maintenance,driver,other',
            'amount'       => 'required|numeric|min:0',
            'notes'        => 'nullable|string',
            'expense_date' => 'required|date',
        ]);

        $expense = $trip->expenses()->create([
            ...$data,
            'recorded_by' => $request->user()->id,
        ]);

        return response()->json($expense->load('recorder'), 201);
    }

    public function destroy(Expense $expense)
    {
        $expense->delete();
        return response()->json(null, 204);
    }
}
