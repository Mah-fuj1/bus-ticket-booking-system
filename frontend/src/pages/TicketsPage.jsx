import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tickets').then(r => setTickets(r.data.data || r.data)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const statusBadge = (s) => {
    const map = { active: 'badge-success', boarded: 'badge-info', cancelled: 'badge-danger' };
    return <span className={`badge ${map[s] || 'badge-muted'}`}>{s}</span>;
  };

  const payBadge = (s) => {
    const map = { paid: 'badge-success', pending: 'badge-warning', refunded: 'badge-muted' };
    return <span className={`badge ${map[s] || 'badge-muted'}`}>{s}</span>;
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>🎫 All Tickets</h1>
          <p>{tickets.length} tickets total</p>
        </div>
      </div>
      <div className="card">
        {loading ? (
          <div>{[1,2,3].map(i => <div key={i} className="skeleton mb-3" style={{height:60}} />)}</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Ticket #</th><th>Passenger</th><th>Route</th><th>Seat</th><th>Fare</th><th>Payment</th><th>Status</th><th>Boarded</th></tr>
              </thead>
              <tbody>
                {tickets.length === 0 ? (
                  <tr><td colSpan={8} style={{textAlign:'center',padding:40,color:'var(--text-muted)'}}>No tickets yet</td></tr>
                ) : tickets.map(t => (
                  <tr key={t.id}>
                    <td><span className="mono font-bold" style={{ color: 'var(--brand-light)', fontSize: '0.8rem' }}>{t.ticket_number}</span></td>
                    <td>
                      <div className="font-semibold">{t.passenger_name}</div>
                      <div className="text-xs text-muted">{t.passenger_email}</div>
                    </td>
                    <td className="text-secondary">
                      {t.trip?.route ? `${t.trip.route.origin} → ${t.trip.route.destination}` : '-'}
                      <div className="text-xs text-muted">{t.trip?.departure_at ? new Date(t.trip.departure_at).toLocaleDateString() : ''}</div>
                    </td>
                    <td><span className="font-bold" style={{ fontSize: '1rem' }}>{t.seat?.seat_number}</span></td>
                    <td className="font-bold text-brand">৳{Number(t.price).toLocaleString()}</td>
                    <td>
                      {payBadge(t.payment_status)}
                      <div className="text-xs text-muted mt-1">{t.payment_method}</div>
                    </td>
                    <td>{statusBadge(t.status)}</td>
                    <td className="text-muted text-xs">
                      {t.boarded_at ? new Date(t.boarded_at).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
