import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function CancellationsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [modal, setModal] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/cancellations?status=${filter}`);
      setRequests(data.data || data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const openModal = (req) => {
    setModal(req);
    setAdminNotes('');
    setRefundAmount(req.refund_amount || req.ticket?.price || '');
  };

  const handleApprove = async () => {
    setSaving(true);
    try {
      await api.patch(`/cancellations/${modal.id}/approve`, { refund_amount: refundAmount, admin_notes: adminNotes });
      toast.success('Cancellation approved. Seat released.');
      setModal(null);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleReject = async () => {
    if (!adminNotes.trim()) { toast.error('Admin notes required for rejection'); return; }
    setSaving(true);
    try {
      await api.patch(`/cancellations/${modal.id}/reject`, { admin_notes: adminNotes });
      toast.success('Cancellation rejected.');
      setModal(null);
      load();
    } catch { toast.error('Failed to reject'); }
    finally { setSaving(false); }
  };

  const statusBadge = (s) => {
    const map = { pending: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger' };
    return <span className={`badge ${map[s]}`}>{s}</span>;
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>❌ Cancellation Requests</h1>
          <p>Review and process passenger cancellation & refund requests</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {['pending', 'approved', 'rejected'].map(s => (
            <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(s)}>
              {s.charAt(0).toUpperCase()+s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div>{[1,2,3].map(i => <div key={i} className="skeleton mb-3" style={{height:60}} />)}</div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <div className="empty-title">No {filter} requests</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Ticket</th><th>Passenger</th><th>Route</th><th>Reason</th><th>Refund</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {requests.map(req => (
                  <tr key={req.id}>
                    <td><span className="mono font-bold" style={{ color: 'var(--brand-light)' }}>{req.ticket?.ticket_number}</span></td>
                    <td>
                      <div className="font-semibold">{req.requester?.name}</div>
                      <div className="text-xs text-muted">{req.requester?.email}</div>
                    </td>
                    <td className="text-secondary">
                      {req.ticket?.trip?.route ? `${req.ticket.trip.route.origin} → ${req.ticket.trip.route.destination}` : '-'}
                    </td>
                    <td style={{ maxWidth: 200 }}>
                      <div className="truncate text-sm text-secondary">{req.reason}</div>
                    </td>
                    <td className="font-bold text-success">৳{Number(req.refund_amount || 0).toLocaleString()}</td>
                    <td>{statusBadge(req.status)}</td>
                    <td>
                      {req.status === 'pending' && (
                        <button className="btn btn-primary btn-sm" onClick={() => openModal(req)}>Review</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Review Cancellation</span>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>
              {[
                ['Ticket', modal.ticket?.ticket_number],
                ['Passenger', modal.requester?.name],
                ['Reason', modal.reason],
                ['Seat', modal.ticket?.seat?.seat_number],
                ['Original Price', `৳${modal.ticket?.price}`],
              ].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.875rem' }}>
                  <span className="text-muted">{l}</span><span className="font-semibold">{v}</span>
                </div>
              ))}
            </div>
            <div className="form-group">
              <label className="form-label">Refund Amount (৳)</label>
              <input className="form-input" type="number" min="0" value={refundAmount} onChange={e => setRefundAmount(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Admin Notes</label>
              <textarea className="form-textarea" style={{ minHeight: 80 }} value={adminNotes} onChange={e => setAdminNotes(e.target.value)} placeholder="Required for rejection..." />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleReject} disabled={saving}>❌ Reject</button>
              <button className="btn btn-success" onClick={handleApprove} disabled={saving}>✅ Approve & Refund</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
