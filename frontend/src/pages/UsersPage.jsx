import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'receptionist', phone: '', is_active: true });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/users?search=${search}&role=${roleFilter}`);
      setUsers(data.data || data);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search, roleFilter]);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal.mode === 'add') {
        const { data } = await api.post('/users', form);
        setUsers(prev => [data, ...prev]);
        toast.success('User created!');
      } else {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        const { data } = await api.patch(`/users/${modal.user.id}`, payload);
        setUsers(prev => prev.map(u => u.id === data.id ? data : u));
        toast.success('User updated!');
      }
      setModal(null); setForm({ name: '', email: '', password: '', role: 'receptionist', phone: '', is_active: true });
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) Object.values(errors).flat().forEach(m => toast.error(m));
      else toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleToggleActive = async (user) => {
    await api.patch(`/users/${user.id}`, { is_active: !user.is_active });
    setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_active: !u.is_active } : u));
    toast.success(user.is_active ? 'User deactivated' : 'User activated');
  };

  const roleColors = { super_admin: 'badge-purple', admin: 'badge-info', receptionist: 'badge-warning', passenger: 'badge-muted' };
  const roleLabels = { super_admin: '👑 Super Admin', admin: '🔧 Admin', receptionist: '🎟️ Receptionist', passenger: '🧍 Passenger' };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>👥 User Management</h1>
          <p>Manage staff accounts and permissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm({ name:'',email:'',password:'',role:'receptionist',phone:'',is_active:true }); setModal({ mode:'add' }); }}>
          + Add User
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
        <input className="form-input" style={{ maxWidth: 280 }} placeholder="🔍 Search name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-select" style={{ maxWidth: 200 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="admin">Admin</option>
          <option value="receptionist">Receptionist</option>
          <option value="passenger">Passenger</option>
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div>{[1,2,3].map(i => <div key={i} className="skeleton mb-3" style={{height:60}} />)}</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>User</th><th>Role</th><th>Phone</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={6} style={{textAlign:'center',padding:40,color:'var(--text-muted)'}}>No users found</td></tr>
                ) : users.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <div style={{ width:36,height:36,borderRadius:'50%',background:'var(--grad-brand)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'0.875rem',color:'white',flexShrink:0 }}>
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold">{user.name}</div>
                          <div className="text-xs text-muted">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`badge ${roleColors[user.role]}`}>{roleLabels[user.role]}</span></td>
                    <td className="text-secondary">{user.phone || '-'}</td>
                    <td><span className={`badge ${user.is_active ? 'badge-success' : 'badge-danger'}`}>{user.is_active ? 'Active' : 'Inactive'}</span></td>
                    <td className="text-muted text-sm">{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setForm({...user, password:''}); setModal({ mode:'edit', user }); }}>✏️</button>
                        <button className={`btn btn-sm ${user.is_active ? 'btn-danger' : 'btn-success'}`} onClick={() => handleToggleActive(user)}>
                          {user.is_active ? '🔒' : '🔓'}
                        </button>
                      </div>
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
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{modal.mode === 'add' ? 'Add New User' : 'Edit User'}</span>
              <button className="modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Password {modal.mode === 'edit' && '(leave blank to keep)'}</label>
                <input className="form-input" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.phone || ''} onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-select" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                  <option value="passenger">Passenger</option>
                </select>
              </div>
              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 24 }}>
                <input type="checkbox" id="is_active" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} style={{ width: 18, height: 18 }} />
                <label htmlFor="is_active" className="form-label" style={{ marginBottom: 0 }}>Account Active</label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : modal.mode === 'add' ? '+ Create User' : 'Update User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
