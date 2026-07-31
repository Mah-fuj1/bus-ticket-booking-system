import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ExpensesPage() {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState({ expenses: [], total_expenses: 0, total_revenue: 0, profit: 0, occupancy_rate: 0 });
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ category: 'fuel', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/trips/${tripId}/expenses`).then(r => setData(r.data)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, [tripId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data: res } = await api.post(`/trips/${tripId}/expenses`, form);
      setData(prev => ({
        ...prev,
        expenses: [res, ...prev.expenses],
        total_expenses: Number(prev.total_expenses) + Number(form.amount),
        profit: Number(prev.total_revenue) - (Number(prev.total_expenses) + Number(form.amount)),
      }));
      setForm({ category: 'fuel', amount: '', expense_date: new Date().toISOString().split('T')[0], notes: '' });
      toast.success('Expense recorded!');
    } catch { toast.error('Failed to record expense'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    const expense = data.expenses.find(e => e.id === id);
    await api.delete(`/expenses/${id}`);
    setData(prev => ({
      ...prev,
      expenses: prev.expenses.filter(e => e.id !== id),
      total_expenses: Number(prev.total_expenses) - Number(expense.amount),
    }));
    toast.success('Expense removed');
  };

  const categoryIcon = { fuel: '⛽', toll: '🛣️', maintenance: '🔧', driver: '👤', other: '📦' };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>💰 Trip Expenses</h1>
          <p>Track costs and calculate profitability</p>
        </div>
        <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back to Trips</button>
      </div>

      {/* P&L Summary */}
      <div className="stat-grid mb-6" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        {[
          { label: 'Total Revenue', value: `৳${Number(data.total_revenue).toLocaleString()}`, color: 'emerald', icon: '💚' },
          { label: 'Total Expenses', value: `৳${Number(data.total_expenses).toLocaleString()}`, color: 'rose', icon: '💸' },
          { label: 'Net Profit', value: `৳${Number(data.profit).toLocaleString()}`, color: data.profit >= 0 ? 'brand' : 'rose', icon: '📊' },
          { label: 'Occupancy', value: `${data.occupancy_rate}%`, color: 'amber', icon: '💺' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value" style={{ fontSize: '1.4rem' }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Add Expense Form */}
        <div className="card">
          <div className="card-header"><span className="card-title">➕ Record Expense</span></div>
          <form onSubmit={handleAdd}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {Object.entries(categoryIcon).map(([k, v]) => <option key={k} value={k}>{v} {k.charAt(0).toUpperCase()+k.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Amount (৳) *</label>
              <input className="form-input" type="number" min="0" step="0.01" required value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" style={{colorScheme:'dark'}} value={form.expense_date} onChange={e => setForm({...form, expense_date: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" style={{ minHeight: 80 }} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="Optional details..." />
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={saving}>
              {saving ? 'Saving...' : '+ Record Expense'}
            </button>
          </form>
        </div>

        {/* Expense List */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">📋 Expense Log ({data.expenses.length})</span>
          </div>
          {data.expenses.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">💸</div><div>No expenses recorded</div></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 480, overflowY: 'auto' }}>
              {data.expenses.map(exp => (
                <div key={exp.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3)', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '1.4rem' }}>{categoryIcon[exp.category] || '📦'}</span>
                  <div style={{ flex: 1 }}>
                    <div className="font-semibold" style={{ fontSize: '0.875rem', textTransform: 'capitalize' }}>{exp.category}</div>
                    {exp.notes && <div className="text-xs text-muted">{exp.notes}</div>}
                    <div className="text-xs text-muted">{exp.expense_date} · {exp.recorder?.name}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="font-bold text-danger">৳{Number(exp.amount).toLocaleString()}</div>
                    <button className="btn btn-danger btn-sm" style={{ marginTop: 4 }} onClick={() => handleDelete(exp.id)}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
