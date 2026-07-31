import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import QRCode from 'react-qr-code';

export default function BookingPage() {
  const { tripId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1); // 1=seat, 2=details, 3=payment, 4=confirm
  const [form, setForm] = useState({ passenger_name: user?.name || '', passenger_email: user?.email || '', passenger_phone: user?.phone || '' });
  const [payMethod, setPayMethod] = useState('bkash');
  const [bkashPhone, setBkashPhone] = useState('');
  const [cardForm, setCardForm] = useState({ card_number: '', expiry_month: '', expiry_year: '', cvv: '', cardholder_name: '' });
  const [booking, setBooking] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [timeLeft, setTimeLeft] = useState(600);

  useEffect(() => {
    let timer;
    if (step === 3 && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (step === 3 && timeLeft <= 0) {
      toast.error('Session expired. Seats lock released.');
      setStep(1);
      setSelectedSeats([]);
      api.get(`/trips/${tripId}/seats`).then(r => setSeats(r.data.seats));
    }
    return () => clearInterval(timer);
  }, [step, timeLeft, tripId]);

  useEffect(() => {
    api.get(`/trips/${tripId}/seats`).then(r => {
      setTrip(r.data.trip); setSeats(r.data.seats);
    }).catch(() => toast.error('Failed to load trip')).finally(() => setLoading(false));
  }, [tripId]);

  const toggleSeat = (seat) => {
    if (seat.status !== 'available') return;
    if (selectedSeats.find(s => s.seat_number === seat.seat_number)) {
      setSelectedSeats(selectedSeats.filter(s => s.seat_number !== seat.seat_number));
    } else {
      if (selectedSeats.length >= 4) {
        toast.error('You can select a maximum of 4 seats.');
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  // Build seat grid layout
  const buildRows = () => {
    if (!trip?.bus) return [];
    const rows = trip.bus.seat_rows;
    const perRow = trip.bus.seats_per_row;
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const result = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 1; c <= perRow; c++) {
        const seatNum = letters[r] + c;
        const seat = seats.find(s => s.seat_number === seatNum);
        row.push(seat || { seat_number: seatNum, status: 'available' });
      }
      result.push({ label: letters[r], seats: row });
    }
    return result;
  };

  const totalFare = selectedSeats.reduce((sum, s) => sum + (s.price || trip?.base_fare || 0), 0);

  const handlePayment = async () => {
    setBooking(true);
    try {
      let transactionId = null;

      if (payMethod === 'card') {
        const { data } = await api.post('/payments/card', {
          amount: totalFare,
          ...cardForm,
        });
        if (!data.success) { toast.error(data.message); setBooking(false); return; }
        transactionId = data.transaction_id;
        toast.success('Card payment successful!');
      } else if (payMethod === 'bkash') {
        const { data } = await api.post('/payments/bkash/initiate', {
          amount: totalFare,
          trip_id: tripId, seat_ids: selectedSeats.map(s => s.id),
        });
        transactionId = data.transaction_id;
        const verified = await api.post('/payments/bkash/verify', { transaction_id: transactionId, status: 'success' });
        toast.success('bKash payment verified!');
      }

      const { data } = await api.post('/tickets', {
        trip_id: tripId,
        seat_ids: selectedSeats.map(s => s.id),
        passenger_name: form.passenger_name,
        passenger_email: form.passenger_email,
        passenger_phone: form.passenger_phone,
        payment_method: payMethod,
        transaction_id: transactionId,
        passenger_id: user?.id,
      });
      setTicket(data);
      setStep(4);
      toast.success('🎉 Ticket booked successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally { setBooking(false); }
  };

  const proceedToPayment = async () => {
    setBooking(true);
    try {
      await api.post('/tickets/lock-seats', {
        trip_id: tripId,
        seat_ids: selectedSeats.map(s => s.id)
      });
      setTimeLeft(600);
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to lock seats. They may be unavailable.');
      api.get(`/trips/${tripId}/seats`).then(r => setSeats(r.data.seats));
      setStep(1);
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!trip) return <div className="empty-state"><div className="empty-icon">❌</div><div>Trip not found</div></div>;

  const rows = buildRows();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', padding: 'var(--space-6)' }}>
      <div className="container" style={{ maxWidth: 900 }}>
        {/* Header */}
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <button onClick={() => navigate(-1)} className="btn btn-ghost btn-sm mb-4">← Back</button>
          <h1 style={{ fontSize: '1.5rem' }}>
            {trip.route?.origin} → {trip.route?.destination}
          </h1>
          <p className="text-secondary">
            🕐 {new Date(trip.departure_at).toLocaleString()} · 🚐 {trip.bus?.name} ({trip.bus?.type}) · 💰 ৳{trip.base_fare} per seat
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
          {['Select Seat', 'Your Details', 'Payment', 'Confirmation'].map((s, i) => (
            <div key={s} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: i + 1 <= step ? 'var(--brand-primary)' : 'var(--bg-elevated)',
                color: i + 1 <= step ? 'white' : 'var(--text-muted)',
                fontSize: '0.75rem', fontWeight: 700,
              }}>{i + 1 < step ? '✓' : i + 1}</div>
              <span style={{ fontSize: '0.78rem', color: i + 1 === step ? 'var(--text-primary)' : 'var(--text-muted)' }}>{s}</span>
              {i < 3 && <div style={{ flex: 1, height: 1, background: 'var(--border-subtle)', marginLeft: 4 }} />}
            </div>
          ))}
        </div>

        {/* Step 1: Seat Selection */}
        {step === 1 && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Select Your Seat</span>
              <span className="text-secondary text-sm">{seats.filter(s => s.status === 'available').length} seats available</span>
            </div>
            <div className="bus-front">🚌 DRIVER · FRONT OF BUS</div>
            <div className="seat-map-container">
              {rows.map(row => (
                <div key={row.label} className="seat-row">
                  <div className="seat-row-label">{row.label}</div>
                  {row.seats.map((seat, idx) => (
                    <>
                      {idx === 2 && <div key="aisle" className="seat-aisle" />}
                      <div key={seat.seat_number}
                        className={`seat ${selectedSeats.find(s => s.seat_number === seat.seat_number) ? 'selected' : seat.status}`}
                        onClick={() => toggleSeat(seat)}
                        title={`Seat ${seat.seat_number} - ${seat.status}`}>
                        {seat.seat_number}
                      </div>
                    </>
                  ))}
                </div>
              ))}
            </div>
            <div className="seat-legend">
              {[['available','#34d399','rgba(16,185,129,0.4)','Available'],
                ['selected','#60a5fa','var(--brand-primary)','Selected'],
                ['booked','#fb7185','rgba(244,63,94,0.3)','Booked'],
                ['reserved','#fbbf24','rgba(245,158,11,0.4)','Reserved']].map(([,c,bc,l]) => (
                <div key={l} className="seat-legend-item">
                  <div className="seat-legend-box" style={{ background: `rgba(${c === '#34d399' ? '16,185,129' : c === '#60a5fa' ? '59,130,246' : c === '#fb7185' ? '244,63,94' : '245,158,11'},0.15)`, borderColor: bc }} />
                  {l}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 'var(--space-5)', textAlign: 'right' }}>
              {selectedSeats.length > 0 && (
                <div style={{ marginBottom: 'var(--space-3)', color: 'var(--text-secondary)' }}>
                  Selected: <strong style={{ color: 'var(--brand-light)' }}>{selectedSeats.map(s => s.seat_number).join(', ')}</strong> · Total: ৳{totalFare}
                </div>
              )}
              <button className="btn btn-primary" disabled={selectedSeats.length === 0} onClick={() => setStep(2)}>
                Continue → Passenger Details
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Passenger Details */}
        {step === 2 && (
          <div className="card">
            <div className="card-header"><span className="card-title">Passenger Details</span></div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" value={form.passenger_name} onChange={e => setForm({...form, passenger_name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input className="form-input" value={form.passenger_phone} onChange={e => setForm({...form, passenger_phone: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email (for e-ticket delivery)</label>
              <input className="form-input" type="email" value={form.passenger_email} onChange={e => setForm({...form, passenger_email: e.target.value})} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary" disabled={!form.passenger_name || booking} onClick={proceedToPayment}>
                {booking ? <><span className="spinner" style={{width:16,height:16}}/> Locking...</> : 'Continue → Payment'}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Payment */}
        {step === 3 && (
          <div className="card">
            <div className="card-header"><span className="card-title">💳 Payment</span></div>
            
            <div style={{ padding: 'var(--space-3)', background: 'rgba(245,158,11,0.1)', color: '#d97706', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>⏳ Seats reserved for payment</span>
              <span style={{ fontWeight: 'bold', fontFamily: 'monospace', fontSize: '1.2rem' }}>
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </span>
            </div>

            <div style={{ marginBottom: 'var(--space-5)', padding: 'var(--space-4)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="text-secondary">Seats: {selectedSeats.map(s => s.seat_number).join(', ')}</span>
                <span className="font-bold">৳{totalFare}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
              {[
                { id: 'bkash', label: '📱 bKash', color: '#e2136e' },
                { id: 'card', label: '💳 Card', color: 'var(--brand-primary)' },
                { id: 'cash', label: '💵 Cash', color: 'var(--accent-emerald)' },
              ].map(m => (
                <button key={m.id} onClick={() => setPayMethod(m.id)}
                  style={{
                    flex: 1, padding: 'var(--space-4)', border: `2px solid`,
                    borderColor: payMethod === m.id ? m.color : 'var(--border-subtle)',
                    background: payMethod === m.id ? `${m.color}15` : 'var(--bg-elevated)',
                    borderRadius: 'var(--radius-md)', color: payMethod === m.id ? m.color : 'var(--text-secondary)',
                    fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s',
                  }}>
                  {m.label}
                </button>
              ))}
            </div>

            {payMethod === 'bkash' && (
              <div className="form-group">
                <label className="form-label">bKash Number</label>
                <input className="form-input" placeholder="01XXXXXXXXX" value={bkashPhone} onChange={e => setBkashPhone(e.target.value)} />
                <p className="form-error" style={{ color: 'var(--text-muted)' }}>Sandbox mode: any valid phone number works</p>
              </div>
            )}

            {payMethod === 'card' && (
              <>
                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input className="form-input mono" placeholder="4242 4242 4242 4242" maxLength={16}
                    value={cardForm.card_number} onChange={e => setCardForm({...cardForm, card_number: e.target.value.replace(/\D/,'')})} />
                  <p className="form-error" style={{ color: 'var(--text-muted)' }}>Test: use card ending in 4242</p>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Cardholder Name</label>
                    <input className="form-input" value={cardForm.cardholder_name} onChange={e => setCardForm({...cardForm, cardholder_name: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expiry (MM / YYYY)</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input className="form-input" placeholder="MM" maxLength={2} value={cardForm.expiry_month} onChange={e => setCardForm({...cardForm, expiry_month: e.target.value})} />
                      <input className="form-input" placeholder="YYYY" maxLength={4} value={cardForm.expiry_year} onChange={e => setCardForm({...cardForm, expiry_year: e.target.value})} />
                    </div>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">CVV</label>
                  <input className="form-input mono" placeholder="123" maxLength={3} value={cardForm.cvv} onChange={e => setCardForm({...cardForm, cvv: e.target.value})} />
                </div>
              </>
            )}

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setStep(2)}>← Back</button>
              <button className="btn btn-success" onClick={handlePayment} disabled={booking}>
                {booking ? <><span className="spinner" style={{width:16,height:16}} /> Processing...</> : `✅ Pay ৳${totalFare}`}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Confirmation */}
        {step === 4 && ticket && (
          <div className="ticket-card slide-up" style={{ maxWidth: 600, margin: '0 auto' }}>
            <div className="ticket-header">
              <div>
                <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>🎉 Master Ticket</div>
                <div className="mono" style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: 2 }}>{ticket.ticket_number}</div>
              </div>
              <span className="badge badge-success">Active ✓</span>
            </div>
            <div className="ticket-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
                {[
                  ['Route', `${ticket.trip?.route?.origin} → ${ticket.trip?.route?.destination}`],
                  ['Bus', `${ticket.trip?.bus?.name} (${ticket.trip?.bus?.type})`],
                  ['Seats', ticket.seats?.map(s => s.seat_number).join(', ')],
                  ['Departure', new Date(ticket.trip?.departure_at).toLocaleString()],
                  ['Passenger', ticket.passenger_name],
                  ['Total Fare', `৳${ticket.price}`],
                ].map(([l, v]) => (
                  <div key={l}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>{l}</div>
                    <div style={{ fontWeight: 600, marginTop: 2 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="ticket-divider"><span>MASTER QR CODE</span></div>
              <div className="ticket-qr" style={{ padding: '1.5rem', background: 'white', borderRadius: 12, display: 'inline-block' }}>
                <QRCode value={ticket.qr_token || ticket.ticket_number} size={180} />
              </div>
              <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 12 }}>
                Present this single QR code for {ticket.seats?.length} passenger(s) at boarding.
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-5)', justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={() => navigate('/my-tickets')}>📋 My Tickets</button>
                <button className="btn btn-primary" onClick={() => navigate('/search')}>🔍 Book Another</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
