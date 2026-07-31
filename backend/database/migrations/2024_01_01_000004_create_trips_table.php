<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('trips', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bus_id')->constrained()->onDelete('cascade');
            $table->foreignId('route_id')->constrained()->onDelete('cascade');
            $table->dateTime('departure_at');
            $table->dateTime('arrival_at')->nullable();
            $table->decimal('base_fare', 10, 2)->default(0);
            $table->enum('status', ['scheduled', 'boarding', 'departed', 'completed', 'cancelled'])->default('scheduled');
            $table->string('driver_name')->nullable();
            $table->string('driver_phone')->nullable();
            $table->json('gps_coordinates')->nullable(); // {lat, lng, updated_at}
            $table->timestamps();
        });
    }

    public function down(): void { Schema::dropIfExists('trips'); }
};
