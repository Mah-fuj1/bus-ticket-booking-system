<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Operator;
use App\Models\Bus;
use App\Models\Route;
use App\Models\Trip;
use App\Models\Seat;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class RealisticDataSeeder extends Seeder
{
    public function run(): void
    {
        $companies = [
            ['name' => 'Sohag Paribahan', 'email' => 'contact@sohag.com'],
            ['name' => 'Green Line Paribahan', 'email' => 'contact@greenline.com'],
            ['name' => 'Hanif Enterprise', 'email' => 'contact@hanif.com'],
        ];

        $routesData = [
            ['Dhaka', 'Chattogram', 300, '06:00:00'],
            ['Dhaka', 'Sylhet', 250, '05:30:00'],
            ['Dhaka', 'Cox\'s Bazar', 400, '08:00:00'],
            ['Dhaka', 'Rajshahi', 280, '05:00:00'],
            ['Dhaka', 'Khulna', 270, '06:30:00'],
        ];

        // Ensure routes exist
        $routes = [];
        foreach ($routesData as [$origin, $destination, $distance, $duration]) {
            $routes[] = Route::firstOrCreate(
                ['origin' => $origin, 'destination' => $destination],
                ['name' => "$origin - $destination", 'distance_km' => $distance, 'estimated_duration_minutes' => 360]
            );
        }

        // Loop companies
        foreach ($companies as $comp) {
            $operator = Operator::firstOrCreate(
                ['name' => $comp['name']],
                ['contact_email' => $comp['email'], 'contact_phone' => '01700000000']
            );

            // Ensure company has at least 5 buses
            $buses = [];
            for ($i = 1; $i <= 5; $i++) {
                $buses[] = Bus::firstOrCreate(
                    ['registration' => strtoupper(substr($comp['name'], 0, 3)) . "-11-000{$i}"],
                    [
                        'operator_id' => $operator->id,
                        'name' => "{$comp['name']} - Coach {$i}",
                        'type' => $i % 2 == 0 ? 'AC' : 'Non-AC',
                        'seat_capacity' => 40,
                        'seat_rows' => 10,
                        'seats_per_row' => 4,
                        'status' => 'active',
                    ]
                );
            }

            // Create 10 trips per day for the next 10 days for this operator
            $today = Carbon::today();
            for ($dayOffset = 0; $dayOffset < 10; $dayOffset++) {
                $date = $today->copy()->addDays($dayOffset);
                
                for ($t = 1; $t <= 10; $t++) {
                    // Pick a random bus and route
                    $bus = $buses[array_rand($buses)];
                    $route = $routes[array_rand($routes)];

                    // Spread departures from 6 AM to 10 PM
                    $hour = 6 + ($t % 16);
                    $departureAt = $date->copy()->setHour($hour)->setMinute(0);
                    $arrivalAt = $departureAt->copy()->addHours(6);

                    $trip = Trip::create([
                        'bus_id' => $bus->id,
                        'route_id' => $route->id,
                        'departure_at' => $departureAt,
                        'arrival_at' => $arrivalAt,
                        'base_fare' => $bus->type === 'AC' ? 1200 : 700,
                        'status' => 'scheduled',
                        'driver_name' => 'Driver ' . rand(1, 100),
                        'driver_phone' => '0180000000' . rand(0, 9),
                    ]);

                    // Generate seats for the trip manually to avoid huge memory spike in model events
                    $this->generateSeatMap($trip, $bus);
                }
            }
        }
    }

    private function generateSeatMap(Trip $trip, Bus $bus): void
    {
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
