<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Ticket Confirmation</title>
    <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #1e3a8a, #2563eb); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .body { padding: 30px; }
        .ticket-info { background: #f8fafc; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .ticket-info table { width: 100%; border-collapse: collapse; }
        .ticket-info td { padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
        .ticket-info td:first-child { font-weight: bold; color: #64748b; width: 40%; }
        .qr-section { text-align: center; padding: 20px; }
        .ticket-number { font-size: 20px; font-weight: bold; color: #1e3a8a; letter-spacing: 2px; }
        .footer { background: #1e3a8a; color: #93c5fd; text-align: center; padding: 20px; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚌 Bus Ticket System</h1>
            <p style="margin:8px 0 0">Booking Confirmation</p>
        </div>
        <div class="body">
            <p>Dear <strong>{{ $ticket->passenger_name }}</strong>,</p>
            <p>Your ticket has been confirmed! Here are your travel details:</p>

            <div class="ticket-info">
                <div class="ticket-number">{{ $ticket->ticket_number }}</div>
                <table>
                    <tr><td>Route</td><td>{{ $ticket->trip->route->origin }} → {{ $ticket->trip->route->destination }}</td></tr>
                    <tr><td>Bus</td><td>{{ $ticket->trip->bus->name }} ({{ $ticket->trip->bus->type }})</td></tr>
                    <tr><td>Seat</td><td>{{ $ticket->seat->seat_number }}</td></tr>
                    <tr><td>Departure</td><td>{{ $ticket->trip->departure_at->format('D, d M Y H:i') }}</td></tr>
                    <tr><td>Fare</td><td>৳{{ number_format($ticket->price, 2) }}</td></tr>
                    <tr><td>Payment</td><td>{{ ucfirst($ticket->payment_method) }} — {{ ucfirst($ticket->payment_status) }}</td></tr>
                </table>
            </div>

            <div class="qr-section">
                <p><strong>Your Boarding QR Code</strong></p>
                {!! $ticket->qr_code !!}
                <p style="color:#64748b;font-size:12px;">Present this QR code at the boarding gate.</p>
            </div>
        </div>
        <div class="footer">
            <p>© {{ date('Y') }} Bus Ticket System. All rights reserved.</p>
            <p>This ticket is non-transferable and valid for single use only.</p>
        </div>
    </div>
</body>
</html>
