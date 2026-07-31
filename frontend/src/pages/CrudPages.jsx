import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

function CrudPage({ title, icon, endpoint, fields, columns, formatRow, extraActions }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | { mode: 'add'|'edit', item?: {} }
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const { data: res } = await api.get(`${endpoint}?page=${p}`);
      if (res.data) { setData(res.data); setMeta(res); }
      else setData(res);
    } catch { toast.error(`Failed to load ${title.toLowerCase()}`); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(page); }, [page]);

  const openAdd = () => { setForm({}); setModal({ mode: 'add' }); };
  const openEdit = (item) => { setForm({ ...item }); setModal({ mode: 'edit', item }); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === 'add') {
        const { data: created } = await api.post(endpoint, form);
        setData(prev => [created, ...prev]);
        toast.success(`${title.slice(0,-1)} created!`);
      } else {
        const { data: updated } = await api.patch(`${endpoint}/${modal.item.id}`, form);
        setData(prev => prev.map(d => d.id === updated.id ? updated : d));
        toast.success(`${title.slice(0,-1)} updated!`);
      }
      setModal(null); setForm({});
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) Object.values(errors).flat().forEach(m => toast.error(m));
      else toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    setDeleting(id);
    try {
      await api.delete(`${endpoint}/${id}`);
      setData(prev => prev.filter(d => d.id !== id));
      toast.success('Deleted successfully');
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(null); }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>{icon} {title}</h1>
          <p>Manage {title.toLowerCase()} · {meta?.total || data.length} total</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openAdd}>+ Add {title.slice(0,-1) || title}</button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 48 }} />)}
          </div>
        ) : data.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">{icon}</div><div className="empty-title">No {title.toLowerCase()} yet</div><button className="btn btn-primary mt-4" onClick={openAdd}>Add First</button></div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}<th>Actions</th></tr></thead>
              <tbody>
                {data.map(item => (
                  <tr key={item.id}>
                    {formatRow(item).map((cell, i) => <td key={i}>{cell}</td>)}
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {extraActions && extraActions(item)}
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" disabled={deleting === item.id} onClick={() => handleDelete(item.id)}>
                          {deleting === item.id ? '...' : '🗑️'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && meta.last_page > 1 && (
          <div className="pagination">
            <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
            {Array.from({ length: Math.min(meta.last_page, 5) }, (_, i) => i + 1).map(p => (
              <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button className="page-btn" disabled={page === meta.last_page} onClick={() => setPage(p => p + 1)}>→</button>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{modal.mode === 'add' ? `Add ${title.slice(0,-1)}` : `Edit ${title.slice(0,-1)}`}</span>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              {fields.map(field => (
                <div key={field.name} className="form-group" style={field.full ? { gridColumn: '1/-1' } : {}}>
                  <label className="form-label">{field.label}</label>
                  {field.type === 'select' ? (
                    <select className="form-select" value={form[field.name] || ''} onChange={e => setForm({...form, [field.name]: e.target.value})}>
                      <option value="">Select {field.label}</option>
                      {field.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea className="form-textarea" value={form[field.name] || ''} onChange={e => setForm({...form, [field.name]: e.target.value})} placeholder={field.placeholder} />
                  ) : (
                    <input className="form-input" type={field.type || 'text'} value={form[field.name] || ''} onChange={e => setForm({...form, [field.name]: e.target.value})} placeholder={field.placeholder} />
                  )}
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : modal.mode === 'add' ? '+ Create' : '✓ Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function BusesPage() {
  return <CrudPage
    title="Fleet" icon="🚌" endpoint="/buses"
    fields={[
      { name: 'registration', label: 'Registration Plate', placeholder: 'DHA-1234' },
      { name: 'name', label: 'Bus Name', placeholder: 'Green Line Express' },
      { name: 'type', label: 'Type', type: 'select', options: [{value:'AC',label:'AC (Air Conditioned)'},{value:'Non-AC',label:'Non-AC'}] },
      { name: 'status', label: 'Status', type: 'select', options: [{value:'active',label:'Active'},{value:'maintenance',label:'Maintenance'},{value:'retired',label:'Retired'}] },
      { name: 'seat_capacity', label: 'Seat Capacity', type: 'number', placeholder: '40' },
      { name: 'seat_rows', label: 'Rows', type: 'number', placeholder: '10' },
      { name: 'seats_per_row', label: 'Seats Per Row', type: 'number', placeholder: '4' },
      { name: 'notes', label: 'Notes', type: 'textarea', full: true },
    ]}
    columns={['Registration', 'Name', 'Type', 'Capacity', 'Status']}
    formatRow={bus => [
      <span className="mono">{bus.registration}</span>,
      <span className="font-semibold">{bus.name}</span>,
      <span className={`badge ${bus.type === 'AC' ? 'badge-info' : 'badge-muted'}`}>{bus.type}</span>,
      `${bus.seat_capacity} seats`,
      <span className={`badge ${bus.status === 'active' ? 'badge-success' : bus.status === 'maintenance' ? 'badge-warning' : 'badge-danger'}`}>{bus.status}</span>,
    ]}
  />;
}

export function RoutesPage() {
  return <CrudPage
    title="Routes" icon="🗺️" endpoint="/routes"
    fields={[
      { name: 'name', label: 'Route Name', placeholder: 'Dhaka → Chittagong' },
      { name: 'origin', label: 'Origin City', placeholder: 'Dhaka' },
      { name: 'destination', label: 'Destination', placeholder: 'Chittagong' },
      { name: 'distance_km', label: 'Distance (km)', type: 'number', placeholder: '264' },
      { name: 'estimated_duration_minutes', label: 'Duration (minutes)', type: 'number', placeholder: '300' },
    ]}
    columns={['Name', 'Route', 'Distance', 'Duration', 'Status']}
    formatRow={route => [
      <span className="font-semibold">{route.name}</span>,
      `${route.origin} → ${route.destination}`,
      route.distance_km ? `${route.distance_km} km` : '-',
      route.estimated_duration_minutes ? `${Math.floor(route.estimated_duration_minutes/60)}h ${route.estimated_duration_minutes%60}m` : '-',
      <span className={`badge ${route.is_active ? 'badge-success' : 'badge-muted'}`}>{route.is_active ? 'Active' : 'Inactive'}</span>,
    ]}
  />;
}
