import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function TripsPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.get('/trips?page=1'),
      api.get('/buses/all'),
      api.get('/routes/all'),
    ]).then(([t, b, r]) => {
      setTrips(t.data.data || t.data);
      setBuses(b.data);
      setRoutes(r.data);
    }).catch(() => toast.error('Failed to load data'))
    .finally(() => setLoading(false));
  }, []);

  const openAdd = () => { setForm({ status: 'scheduled' }); setModal({ mode: 'add' }); };
  const openEdit = (trip) => { setForm({ ...trip, departure_at: trip.departure_at?.slice(0,16), arrival_at: trip.arrival_at?.slice(0,16) }); setModal({ mode: 'edit', trip }); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === 'add') {
        const { data } = await api.post('/trips', form);
        setTrips(prev => [data, ...prev]);
        toast.success('Trip created! Seat map generated automatically.');
      } else {
        const { data } = await api.patch(`/trips/${modal.trip.id}`, form);
        setTrips(prev => prev.map(t => t.id === data.id ? data : t));
        toast.success('Trip updated!');
      }
      setModal(null); setForm({});
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) Object.values(errors).flat().forEach(m => toast.error(m));
      else toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this trip and all its seats?')) return;
    await api.delete(`/trips/${id}`);
    setTrips(prev => prev.filter(t => t.id !== id));
    toast.success('Trip deleted');
  };

  const statusColors = { scheduled: 'badge-info', boarding: 'badge-warning', departed: 'badge-purple', completed: 'badge-success', cancelled: 'badge-danger' };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>📅 Trips</h1>
          <p>Schedule and manage bus journeys · {trips.length} trips</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Schedule Trip</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Route</th><th>Bus</th><th>Departure</th><th>Fare</th><th>Status</th><th>Driver</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {trips.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No trips yet. Schedule your first trip.</td></tr>
              ) : trips.map(trip => (
                <tr key={trip.id}>
                  <td>
                    <div className="font-semibold">{trip.route?.origin} → {trip.route?.destination}</div>
                    <div className="text-xs text-muted">{trip.route?.name}</div>
                  </td>
                  <td>
                    <div>{trip.bus?.name}</div>
                    <div className="text-xs text-muted">{trip.bus?.registration} · {trip.bus?.type}</div>
                  </td>
                  <td>
                    <div>{trip.departure_at ? new Date(trip.departure_at).toLocaleDateString() : '-'}</div>
                    <div className="text-xs text-muted">{trip.departure_at ? new Date(trip.departure_at).toLocaleTimeString() : ''}</div>
                  </td>
                  <td className="font-bold text-brand">৳{Number(trip.base_fare).toLocaleString()}</td>
                  <td><span className={`badge ${statusColors[trip.status] || 'badge-muted'}`}>{trip.status}</span></td>
                  <td className="text-secondary">{trip.driver_name || '-'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/trips/${trip.id}/seats`)}>💺 Seats</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/trips/${trip.id}/expenses`)}>💰</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(trip)}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(trip.id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{modal.mode === 'add' ? '+ Schedule Trip' : 'Edit Trip'}</span>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Bus</label>
                <select className="form-select" value={form.bus_id || ''} onChange={e => setForm({...form, bus_id: e.target.value})}>
                  <option value="">Select Bus</option>
                  {buses.map(b => <option key={b.id} value={b.id}>{b.name} ({b.registration})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Route</label>
                <select className="form-select" value={form.route_id || ''} onChange={e => setForm({...form, route_id: e.target.value})}>
                  <option value="">Select Route</option>
                  {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Departure</label>
                <input className="form-input" type="datetime-local" style={{colorScheme:'dark'}} value={form.departure_at || ''} onChange={e => setForm({...form, departure_at: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Arrival (optional)</label>
                <input className="form-input" type="datetime-local" style={{colorScheme:'dark'}} value={form.arrival_at || ''} onChange={e => setForm({...form, arrival_at: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Base Fare (৳)</label>
                <input className="form-input" type="number" value={form.base_fare || ''} onChange={e => setForm({...form, base_fare: e.target.value})} placeholder="800" />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status || 'scheduled'} onChange={e => setForm({...form, status: e.target.value})}>
                  {['scheduled','boarding','departed','completed','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Driver Name</label>
                <input className="form-input" value={form.driver_name || ''} onChange={e => setForm({...form, driver_name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Driver Phone</label>
                <input className="form-input" value={form.driver_phone || ''} onChange={e => setForm({...form, driver_phone: e.target.value})} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : modal.mode === 'add' ? '+ Create Trip' : 'Update Trip'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
