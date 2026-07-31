<?php

namespace Database\Seeders;

use App\Models\Bus;
use App\Models\CancellationRequest;
use App\Models\Expense;
use App\Models\Route;
use App\Models\Seat;
use App\Models\Ticket;
use App\Models\Trip;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── STAFF ACCOUNTS ──────────────────────────────────────────
        $superAdmin = User::firstOrCreate(['email' => 'superadmin@busticket.com'], [
            'name' => 'Rahul Hasan', 'password' => Hash::make('password'),
            'role' => 'super_admin', 'phone' => '01700000000', 'is_active' => true,
        ]);
        $admin = User::firstOrCreate(['email' => 'admin@busticket.com'], [
            'name' => 'Karim Ahmed', 'password' => Hash::make('password'),
            'role' => 'admin', 'phone' => '01700000001', 'is_active' => true,
        ]);
        $admin2 = User::firstOrCreate(['email' => 'admin2@busticket.com'], [
            'name' => 'Nadia Islam', 'password' => Hash::make('password'),
            'role' => 'admin', 'phone' => '01700000003', 'is_active' => true,
        ]);
        $receptionist = User::firstOrCreate(['email' => 'receptionist@busticket.com'], [
            'name' => 'Sadia Akter', 'password' => Hash::make('password'),
            'role' => 'receptionist', 'phone' => '01700000002', 'is_active' => true,
        ]);
        $receptionist2 = User::firstOrCreate(['email' => 'receptionist2@busticket.com'], [
            'name' => 'Imran Hossain', 'password' => Hash::make('password'),
            'role' => 'receptionist', 'phone' => '01700000004', 'is_active' => true,
        ]);
        $receptionist3 = User::firstOrCreate(['email' => 'receptionist3@busticket.com'], [
            'name' => 'Farzana Khatun', 'password' => Hash::make('password'),
            'role' => 'receptionist', 'phone' => '01700000005', 'is_active' => true,
        ]);

        // ── PASSENGER ACCOUNTS ──────────────────────────────────────
        $passengers = [
            User::firstOrCreate(['email' => 'passenger@busticket.com'], [
                'name' => 'John Doe', 'password' => Hash::make('password'),
                'role' => 'passenger', 'phone' => '01811111111', 'is_active' => true,
            ]),
            User::firstOrCreate(['email' => 'farhan@example.com'], [
                'name' => 'Farhan Rahman', 'password' => Hash::make('password'),
                'role' => 'passenger', 'phone' => '01822222222', 'is_active' => true,
            ]),
            User::firstOrCreate(['email' => 'tania@example.com'], [
                'name' => 'Tania Begum', 'password' => Hash::make('password'),
                'role' => 'passenger', 'phone' => '01833333333', 'is_active' => true,
            ]),
            User::firstOrCreate(['email' => 'rahim@example.com'], [
                'name' => 'Abdur Rahim', 'password' => Hash::make('password'),
                'role' => 'passenger', 'phone' => '01844444444', 'is_active' => true,
            ]),
            User::firstOrCreate(['email' => 'sumaiya@example.com'], [
                'name' => 'Sumaiya Sultana', 'password' => Hash::make('password'),
                'role' => 'passenger', 'phone' => '01855555555', 'is_active' => true,
            ]),
        ];

        // ── BUSES ───────────────────────────────────────────────────
        $busData = [
            ['registration' => 'DHA-1234', 'name' => 'Green Line Express', 'type' => 'AC',     'seat_capacity' => 40, 'seat_rows' => 10, 'seats_per_row' => 4, 'status' => 'active'],
            ['registration' => 'DHA-5678', 'name' => 'Hanif Enterprise',   'type' => 'Non-AC', 'seat_capacity' => 44, 'seat_rows' => 11, 'seats_per_row' => 4, 'status' => 'active'],
            ['registration' => 'CTG-9012', 'name' => 'Shyamoli Paribahan', 'type' => 'AC',     'seat_capacity' => 36, 'seat_rows' => 9,  'seats_per_row' => 4, 'status' => 'active'],
            ['registration' => 'CTG-3456', 'name' => 'Ena Transport',      'type' => 'Non-AC', 'seat_capacity' => 40, 'seat_rows' => 10, 'seats_per_row' => 4, 'status' => 'active'],
            ['registration' => 'SYL-7890', 'name' => 'SR Travels',         'type' => 'AC',     'seat_capacity' => 40, 'seat_rows' => 10, 'seats_per_row' => 4, 'status' => 'active'],
            ['registration' => 'DHA-2222', 'name' => 'Royal Coach',        'type' => 'AC',     'seat_capacity' => 36, 'seat_rows' => 9,  'seats_per_row' => 4, 'status' => 'active'],
        ];
        $buses = collect($busData)->map(fn($b) => Bus::firstOrCreate(['registration' => $b['registration']], $b));

        // ── ROUTES ──────────────────────────────────────────────────
        $routeData = [
            ['name' => 'Dhaka → Chittagong',    'origin' => 'Dhaka',       'destination' => 'Chittagong',  'stops' => ['Comilla', 'Feni'],           'distance_km' => 264, 'estimated_duration_minutes' => 300],
            ['name' => 'Dhaka → Sylhet',         'origin' => 'Dhaka',       'destination' => 'Sylhet',      'stops' => ['Narsingdi', 'Brahmanbaria'], 'distance_km' => 243, 'estimated_duration_minutes' => 360],
            ['name' => "Dhaka → Cox's Bazar",    'origin' => 'Dhaka',       'destination' => "Cox's Bazar", 'stops' => ['Chittagong', 'Patiya'],      'distance_km' => 414, 'estimated_duration_minutes' => 480],
            ['name' => 'Chittagong → Sylhet',    'origin' => 'Chittagong',  'destination' => 'Sylhet',      'stops' => ['Comilla'],                   'distance_km' => 324, 'estimated_duration_minutes' => 420],
            ['name' => 'Dhaka → Rajshahi',       'origin' => 'Dhaka',       'destination' => 'Rajshahi',    'stops' => ['Sirajganj'],                 'distance_km' => 254, 'estimated_duration_minutes' => 330],
            ['name' => 'Dhaka → Khulna',         'origin' => 'Dhaka',       'destination' => 'Khulna',      'stops' => ['Jessore'],                   'distance_km' => 280, 'estimated_duration_minutes' => 360],
        ];
        $routes = collect($routeData)->map(fn($r) => Route::firstOrCreate(['name' => $r['name']], $r));

        $letters = range('A', 'Z');

        // ── 10 TRIPS ────────────────────────────────────────────────
        $tripConfigs = [
            // Past completed trips (great for revenue charts)
            ['bus' => $buses[0], 'route' => $routes[0], 'depart' => now()->subDays(7)->setHour(8)->setMinute(0),  'fare' => 800,  'status' => 'completed', 'driver' => 'Mizanur Rahman'],
            ['bus' => $buses[1], 'route' => $routes[1], 'depart' => now()->subDays(6)->setHour(20)->setMinute(0), 'fare' => 550,  'status' => 'completed', 'driver' => 'Alaul Kabir'],
            ['bus' => $buses[2], 'route' => $routes[2], 'depart' => now()->subDays(5)->setHour(18)->setMinute(0), 'fare' => 1100, 'status' => 'completed', 'driver' => 'Shafiqul Islam'],
            ['bus' => $buses[3], 'route' => $routes[4], 'depart' => now()->subDays(4)->setHour(7)->setMinute(30), 'fare' => 700,  'status' => 'completed', 'driver' => 'Habibur Rahman'],
            ['bus' => $buses[4], 'route' => $routes[5], 'depart' => now()->subDays(3)->setHour(9)->setMinute(0),  'fare' => 750,  'status' => 'completed', 'driver' => 'Tariqul Alam'],
            // Today / current trips
            ['bus' => $buses[5], 'route' => $routes[0], 'depart' => now()->subHours(2)->setMinute(0),             'fare' => 800,  'status' => 'departed',  'driver' => 'Nasir Uddin'],
            ['bus' => $buses[0], 'route' => $routes[3], 'depart' => now()->addHours(3)->setMinute(0),             'fare' => 650,  'status' => 'boarding',  'driver' => 'Jahangir Hossain'],
            // Upcoming trips
            ['bus' => $buses[1], 'route' => $routes[1], 'depart' => now()->addDay()->setHour(8)->setMinute(0),    'fare' => 550,  'status' => 'scheduled', 'driver' => 'Bellal Ahmed'],
            ['bus' => $buses[2], 'route' => $routes[2], 'depart' => now()->addDay()->setHour(21)->setMinute(0),   'fare' => 1200, 'status' => 'scheduled', 'driver' => 'Kamal Uddin'],
            ['bus' => $buses[3], 'route' => $routes[5], 'depart' => now()->addDays(2)->setHour(7)->setMinute(0),  'fare' => 750,  'status' => 'scheduled', 'driver' => 'Rubel Hossain'],
        ];

        $gpsPoints = [
            ['lat' => 23.7104, 'lng' => 90.4074], // Dhaka
            ['lat' => 23.4607, 'lng' => 91.1809], // Comilla
            ['lat' => 22.3569, 'lng' => 91.7832], // Chittagong
            ['lat' => 24.8949, 'lng' => 91.8687], // Sylhet
            ['lat' => 21.4272, 'lng' => 92.0058], // Cox's Bazar
            ['lat' => 23.8041, 'lng' => 90.4152], // Near Dhaka
        ];

        $passengerPool = [
            ['name' => 'John Doe',          'email' => 'passenger@busticket.com',  'phone' => '01811111111'],
            ['name' => 'Farhan Rahman',     'email' => 'farhan@example.com',        'phone' => '01822222222'],
            ['name' => 'Tania Begum',       'email' => 'tania@example.com',         'phone' => '01833333333'],
            ['name' => 'Abdur Rahim',       'email' => 'rahim@example.com',         'phone' => '01844444444'],
            ['name' => 'Sumaiya Sultana',   'email' => 'sumaiya@example.com',       'phone' => '01855555555'],
            ['name' => 'Kamal Hossain',     'email' => 'kamal@example.com',         'phone' => '01866666666'],
            ['name' => 'Nasreen Akter',     'email' => 'nasreen@example.com',       'phone' => '01877777777'],
            ['name' => 'Iqbal Hossain',     'email' => 'iqbal@example.com',         'phone' => '01888888888'],
            ['name' => 'Mitu Khanam',       'email' => 'mitu@example.com',          'phone' => '01899999999'],
            ['name' => 'Sagor Ahmed',       'email' => 'sagor@example.com',         'phone' => '01711111111'],
            ['name' => 'Rokeya Sultana',    'email' => 'rokeya@example.com',        'phone' => '01722222222'],
            ['name' => 'Babul Mia',         'email' => 'babul@example.com',         'phone' => '01733333333'],
        ];

        $payMethods = ['cash', 'bkash', 'card', 'bkash', 'cash', 'card', 'cash', 'bkash', 'cash', 'card'];
        $sellers    = [$receptionist, $receptionist2, $receptionist3];
        $ticketCount = 0;
        $allTickets = [];

        foreach ($tripConfigs as $idx => $tc) {
            $gps = $gpsPoints[$idx % count($gpsPoints)];
            $trip = Trip::create([
                'bus_id'          => $tc['bus']->id,
                'route_id'        => $tc['route']->id,
                'departure_at'    => $tc['depart'],
                'arrival_at'      => $tc['depart']->copy()->addMinutes($tc['route']['estimated_duration_minutes']),
                'base_fare'       => $tc['fare'],
                'status'          => $tc['status'],
                'driver_name'     => $tc['driver'],
                'driver_phone'    => '017' . rand(10000000, 99999999),
                'gps_coordinates' => ['lat' => $gps['lat'], 'lng' => $gps['lng'], 'updated_at' => now()->toIso8601String()],
            ]);

            // Generate all seats for this trip
            $seatRows = [];
            for ($r = 0; $r < $tc['bus']->seat_rows; $r++) {
                for ($c = 1; $c <= $tc['bus']->seats_per_row; $c++) {
                    $seatRows[] = [
                        'trip_id'     => $trip->id,
                        'seat_number' => $letters[$r] . $c,
                        'status'      => 'available',
                        'price'       => $tc['fare'],
                        'created_at'  => now(),
                        'updated_at'  => now(),
                    ];
                }
            }
            Seat::insert($seatRows);

            // Sell seats on every trip (more on past/departed trips)
            $seatsToSell = match($tc['status']) {
                'completed' => 12,
                'departed'  => 8,
                'boarding'  => 5,
                'scheduled' => 2,
                default     => 3,
            };

            $availableSeats = $trip->seats()->limit($seatsToSell)->get();
            foreach ($availableSeats as $seatIdx => $seat) {
                $pax    = $passengerPool[($ticketCount) % count($passengerPool)];
                $paxUser= $passengers[$seatIdx % count($passengers)];
                $seller = $sellers[$seatIdx % count($sellers)];
                $payM   = $payMethods[$ticketCount % count($payMethods)];
                $txnId  = ($payM !== 'cash') ? strtoupper(Str::random(10)) : null;
                $boughtAt = $tc['depart']->copy()->subDays(rand(1, 3))->subHours(rand(1, 12));

                $seat->update(['status' => 'booked']);

                $ticket = Ticket::create([
                    'ticket_number'   => 'BT-' . strtoupper(Str::random(8)),
                    'trip_id'         => $trip->id,
                    'passenger_id'    => $paxUser->id,
                    'sold_by'         => $seller->id,
                    'passenger_name'  => $pax['name'],
                    'passenger_email' => $pax['email'],
                    'passenger_phone' => $pax['phone'],
                    'price'           => $tc['fare'],
                    'status'          => in_array($tc['status'], ['completed', 'departed']) ? 'boarded' : 'active',
                    'qr_token'        => Str::uuid()->toString(),
                    'qr_code'         => '<svg><!-- QR --></svg>',
                    'payment_method'  => $payM,
                    'payment_status'  => 'paid',
                    'transaction_id'  => $txnId,
                    'boarded_at'      => in_array($tc['status'], ['completed', 'departed']) ? $tc['depart']->copy()->subMinutes(rand(5, 30)) : null,
                    'created_at'      => $boughtAt,
                    'updated_at'      => $boughtAt,
                ]);

                $ticket->seats()->attach($seat->id);
                $allTickets[] = $ticket;
                $ticketCount++;
            }

            // Add realistic expenses for every trip
            $expenseData = [
                ['category' => 'fuel',        'amount' => rand(2500, 5000), 'notes' => 'Diesel — full tank before departure'],
                ['category' => 'toll',        'amount' => rand(150, 400),   'notes' => 'Highway toll charges'],
                ['category' => 'driver',      'amount' => rand(800, 2000),  'notes' => 'Driver allowance & trip payment'],
                ['category' => 'maintenance', 'amount' => rand(200, 800),   'notes' => 'Pre-trip inspection & minor repairs'],
            ];
            foreach ($expenseData as $exp) {
                Expense::create([
                    'trip_id'      => $trip->id,
                    'recorded_by'  => $admin->id,
                    'category'     => $exp['category'],
                    'amount'       => $exp['amount'],
                    'expense_date' => $tc['depart']->toDateString(),
                    'notes'        => $exp['notes'],
                ]);
            }
        }

        // ── CANCELLATION REQUESTS ───────────────────────────────────
        // 1 pending, 1 approved, 1 rejected
        if (count($allTickets) >= 3) {
            CancellationRequest::create([
                'ticket_id'    => $allTickets[0]->id,
                'requested_by' => $passengers[0]->id,
                'reason'       => 'My travel plans changed due to a family emergency. Please process my refund.',
                'status'       => 'pending',
            ]);

            CancellationRequest::create([
                'ticket_id'      => $allTickets[1]->id,
                'requested_by'   => $passengers[1]->id,
                'reason'         => 'I booked the wrong date by mistake.',
                'status'         => 'approved',
                'admin_notes'    => 'Refund approved as request was made 24 hours before departure.',
                'refund_amount'  => $allTickets[1]->price * 0.9,
                'reviewed_by'    => $admin->id,
                'reviewed_at'    => now()->subDays(1),
            ]);

            CancellationRequest::create([
                'ticket_id'    => $allTickets[2]->id,
                'requested_by' => $passengers[2]->id,
                'reason'       => 'I want to cancel and travel tomorrow instead.',
                'status'       => 'rejected',
                'admin_notes'  => 'Cancellation rejected — request submitted less than 2 hours before departure per policy.',
                'reviewed_by'  => $admin->id,
                'reviewed_at'  => now()->subHours(5),
            ]);
        }
    }
}
