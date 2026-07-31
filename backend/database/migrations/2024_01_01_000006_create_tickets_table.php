<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_number')->unique();
            $table->foreignId('trip_id')->constrained()->onDelete('cascade');
            $table->foreignId('passenger_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('sold_by')->nullable()->constrained('users')->onDelete('set null');
            $table->string('passenger_name');
            $table->string('passenger_phone')->nullable();
            $table->string('passenger_email')->nullable();
            $table->decimal('price', 10, 2);
            $table->enum('status', ['active', 'boarded', 'cancelled'])->default('active');
            $table->text('qr_code')->nullable(); // SVG string, changed to text to prevent length issues
            $table->string('qr_token')->unique()->nullable(); // Unique verification token
            $table->enum('payment_method', ['cash', 'bkash', 'card', 'online'])->default('cash');
            $table->enum('payment_status', ['pending', 'paid', 'refunded'])->default('pending');
            $table->string('transaction_id')->nullable();
            $table->timestamp('boarded_at')->nullable();
            $table->timestamps();
        });

        Schema::create('seat_ticket', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained()->onDelete('cascade');
            $table->foreignId('seat_id')->constrained()->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void { Schema::dropIfExists('tickets'); }
};
