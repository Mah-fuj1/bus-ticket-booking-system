import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function SeatMapPage() {
  const { tripId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [bookingModal, setBookingModal] = useState(false);
  const [form, setForm] = useState({ passenger_name: '', passenger_phone: '', passenger_email: '', payment_method: 'cash' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    api.get(`/trips/${tripId}/seats`).then(r => {
      setTrip(r.data.trip); setSeats(r.data.seats);
    }).catch(() => toast.error('Failed to load seat map')).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [tripId]);

  const buildRows = () => {
    if (!trip?.bus) return [];
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const rows = trip.bus.seat_rows, perRow = trip.bus.seats_per_row;
    return Array.from({ length: rows }, (_, r) => ({
      label: letters[r],
      seats: Array.from({ length: perRow }, (_, c) => {
        const num = letters[r] + (c + 1);
        return seats.find(s => s.seat_number === num) || { seat_number: num, status: 'available' };
      }),
    }));
  };

  const handleBook = async () => {
    if (!form.passenger_name.trim()) { toast.error('Passenger name required'); return; }
    setSaving(true);
    try {
      await api.post('/tickets', {
        trip_id: tripId,
        seat_id: selectedSeat.id,
        ...form,
        passenger_id: user.id,
      });
      toast.success(`Ticket created for Seat ${selectedSeat.seat_number}!`);
      setBookingModal(false); setSelectedSeat(null);
      setForm({ passenger_name: '', passenger_phone: '', passenger_email: '', payment_method: 'cash' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setSaving(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const rows = buildRows();
  const stats = { available: seats.filter(s => s.status === 'available').length, booked: seats.filter(s => s.status === 'booked').length };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>💺 Seat Map</h1>
          <p>{trip?.route?.origin} → {trip?.route?.destination} · {trip?.bus?.name} · {new Date(trip?.departure_at).toLocaleString()}</p>
        </div>
        <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
      </div>

      {/* Summary Cards */}
      <div className="stat-grid mb-6" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        {[
          { label: 'Available', value: stats.available, color: 'emerald', icon: '💚' },
          { label: 'Booked', value: stats.booked, color: 'rose', icon: '🔴' },
          { label: 'Total Seats', value: seats.length, color: 'brand', icon: '💺' },
          { label: 'Occupancy', value: `${Math.round((stats.booked/seats.length)*100) || 0}%`, color: 'amber', icon: '📊' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">🚌 Bus Layout · Click Available Seat to Book</span>
          <button className="btn btn-secondary btn-sm" onClick={load}>🔄 Refresh</button>
        </div>
        <div className="bus-front">🚌 FRONT OF BUS · DRIVER SEAT</div>
        <div className="seat-map-container">
          {rows.map(row => (
            <div key={row.label} className="seat-row">
              <div className="seat-row-label">{row.label}</div>
              {row.seats.map((seat, idx) => (
                <>
                  {idx === 2 && <div key="aisle" className="seat-aisle" />}
                  <div key={seat.seat_number}
                    className={`seat ${selectedSeat?.seat_number === seat.seat_number ? 'selected' : seat.status}`}
                    title={`Seat ${seat.seat_number} · ${seat.status}${seat.status === 'available' ? ' · Click to book' : ''}`}
                    onClick={() => {
                      if (seat.status !== 'available') return;
                      setSelectedSeat(seat);
                      setBookingModal(true);
                    }}>
                    {seat.seat_number}
                  </div>
                </>
              ))}
            </div>
          ))}
        </div>
        <div className="seat-legend">
          {[['Available','#34d399','rgba(16,185,129,0.4)'],['Selected','#60a5fa','var(--brand-primary)'],['Booked','#fb7185','rgba(244,63,94,0.3)'],['Reserved','#fbbf24','rgba(245,158,11,0.4)']].map(([l,c,bc]) => (
            <div key={l} className="seat-legend-item">
              <div className="seat-legend-box" style={{ background: bc + '30', borderColor: bc }} />
              {l}
            </div>
          ))}
        </div>
      </div>

      {bookingModal && selectedSeat && (
        <div className="modal-overlay" onClick={() => { setBookingModal(false); setSelectedSeat(null); }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">🎫 Book Seat {selectedSeat.seat_number}</span>
              <button className="modal-close" onClick={() => { setBookingModal(false); setSelectedSeat(null); }}>✕</button>
            </div>
            <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>
              <div className="flex justify-between">
                <span className="text-muted">Seat</span><strong>{selectedSeat.seat_number}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Fare</span><strong className="text-brand">৳{selectedSeat.price || trip.base_fare}</strong>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Passenger Name *</label>
              <input className="form-input" value={form.passenger_name} onChange={e => setForm({...form, passenger_name: e.target.value})} placeholder="Full name" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.passenger_phone} onChange={e => setForm({...form, passenger_phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={form.passenger_email} onChange={e => setForm({...form, passenger_email: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select className="form-select" value={form.payment_method} onChange={e => setForm({...form, payment_method: e.target.value})}>
                <option value="cash">Cash</option><option value="bkash">bKash</option><option value="card">Card</option>
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => { setBookingModal(false); setSelectedSeat(null); }}>Cancel</button>
              <button className="btn btn-success" onClick={handleBook} disabled={saving}>
                {saving ? 'Booking...' : `✅ Confirm Booking · ৳${selectedSeat.price || trip.base_fare}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
