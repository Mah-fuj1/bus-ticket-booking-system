<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('buses', function (Blueprint $table) {
            $table->id();
            $table->string('registration')->unique();
            $table->string('name');
            $table->enum('type', ['AC', 'Non-AC'])->default('Non-AC');
            $table->integer('seat_capacity')->default(40);
            $table->integer('seat_rows')->default(10);
            $table->integer('seats_per_row')->default(4);
            $table->enum('status', ['active', 'maintenance', 'retired'])->default('active');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void { Schema::dropIfExists('buses'); }
};
