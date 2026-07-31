<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('seats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trip_id')->constrained()->onDelete('cascade');
            $table->string('seat_number'); // e.g., A1, A2, B1
            $table->enum('status', ['available', 'reserved', 'booked'])->default('available');
            $table->decimal('price', 10, 2)->nullable();
            $table->timestamps();

            $table->unique(['trip_id', 'seat_number']);
        });
    }

    public function down(): void { Schema::dropIfExists('seats'); }
};
