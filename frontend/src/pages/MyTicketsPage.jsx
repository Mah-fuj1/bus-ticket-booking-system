import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import QRCode from 'react-qr-code';

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api.get('/tickets/my').then(r => setTickets(r.data)).catch(() => toast.error('Failed to load tickets')).finally(() => setLoading(false));
  }, []);

  const handleCancel = async () => {
    if (!cancelReason.trim()) { toast.error('Please provide a reason'); return; }
    setCancelling(true);
    try {
      await api.post('/cancellations', { ticket_id: cancelModal.id, reason: cancelReason });
      toast.success('Cancellation request submitted! Admin will review it shortly.');
      setCancelModal(null); setCancelReason('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit cancellation');
    } finally { setCancelling(false); }
  };

  const statusBadge = (status) => {
    const map = { active: 'badge-success', boarded: 'badge-info', cancelled: 'badge-danger' };
    return <span className={`badge ${map[status] || 'badge-muted'}`}>{status}</span>;
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', padding: 'var(--space-6)' }}>
      <div className="container" style={{ maxWidth: 900 }}>
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <h1>🎫 My Tickets</h1>
          <p className="text-secondary">{tickets.length} ticket{tickets.length !== 1 ? 's' : ''} total</p>
        </div>

        {tickets.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon">🎫</div>
            <div className="empty-title">No tickets yet</div>
            <div className="empty-desc">Book your first trip to see tickets here</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {tickets.map(ticket => (
              <div key={ticket.id} className="card" style={{ cursor: 'pointer' }} onClick={() => setSelected(selected?.id === ticket.id ? null : ticket)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-5)' }}>
                  <div style={{ fontSize: '2.5rem' }}>🎫</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 4 }}>
                      <span className="mono font-bold" style={{ color: 'var(--brand-light)' }}>{ticket.ticket_number}</span>
                      {statusBadge(ticket.status)}
                    </div>
                    <div className="font-semibold" style={{ marginBottom: 4 }}>
                      {ticket.trip?.route?.origin} → {ticket.trip?.route?.destination}
                    </div>
                    <div className="text-secondary text-sm">
                      🕐 {new Date(ticket.trip?.departure_at).toLocaleString()} · 💺 Seats: {ticket.seats?.map(s => s.seat_number).join(', ')} · 💰 ৳{ticket.price}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="text-sm text-muted">{ticket.payment_method}</div>
                    {ticket.status === 'active' && (
                      <button className="btn btn-danger btn-sm mt-2"
                        onClick={e => { e.stopPropagation(); setCancelModal(ticket); }}>
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded QR */}
                {selected?.id === ticket.id && (
                  <div className="slide-up" style={{ marginTop: 'var(--space-5)', borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-5)', textAlign: 'center' }}>
                    <div className="ticket-qr" style={{ display: 'inline-block', padding: 'var(--space-4)', background: 'white', borderRadius: 'var(--radius-md)' }}>
                      <QRCode value={ticket.qr_token || ticket.ticket_number} size={200} />
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 'var(--space-3)' }}>
                      Present this QR code at the boarding gate
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      {cancelModal && (
        <div className="modal-overlay" onClick={() => setCancelModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">❌ Cancel Ticket</span>
              <button className="modal-close" onClick={() => setCancelModal(null)}>✕</button>
            </div>
            <p className="text-secondary" style={{ marginBottom: 'var(--space-5)' }}>
              Submitting a cancellation request for ticket <strong className="mono" style={{ color: 'var(--brand-light)' }}>{cancelModal.ticket_number}</strong>. An admin will review and process your refund.
            </p>
            <div className="form-group">
              <label className="form-label">Reason for Cancellation *</label>
              <textarea className="form-textarea" value={cancelReason} onChange={e => setCancelReason(e.target.value)}
                placeholder="Please provide a reason for cancellation..." />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setCancelModal(null)}>Keep Ticket</button>
              <button className="btn btn-danger" onClick={handleCancel} disabled={cancelling}>
                {cancelling ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
