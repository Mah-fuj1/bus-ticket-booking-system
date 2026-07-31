<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Operator;
use App\Models\User;
use App\Models\Bus;

class OperatorSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $operator = Operator::firstOrCreate(
            ['name' => 'Sohag Paribahan'],
            ['contact_email' => 'contact@sohag.com', 'contact_phone' => '01700000000']
        );

        // Assign receptionists to Sohag Paribahan
        User::where('role', 'receptionist')->update(['operator_id' => $operator->id]);

        // Assign all existing buses to Sohag Paribahan
        Bus::query()->update(['operator_id' => $operator->id]);
    }
}
