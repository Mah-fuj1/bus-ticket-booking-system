import { useState, useEffect } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('login');
  const [regForm, setRegForm] = useState({ name: '', email: '', password: '', password_confirmation: '', phone: '' });
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      toast('You are already logged in. Please log out first.', { icon: 'ℹ️' });
      navigate(user.role === 'passenger' ? '/my-tickets' : '/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const demoAccounts = [
    { role: 'Super Admin', email: 'superadmin@busticket.com', color: 'purple' },
    { role: 'Admin',       email: 'admin@busticket.com',      color: 'brand'  },
    { role: 'Receptionist',email: 'receptionist@busticket.com',color:'emerald' },
    { role: 'Passenger',   email: 'passenger@busticket.com',  color: 'amber'  },
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'passenger' ? '/my-tickets' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(regForm);
      toast.success('Account created! Welcome aboard!');
      navigate('/my-tickets');
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors) Object.values(errors).flat().forEach(msg => toast.error(msg));
      else toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const fillDemo = (email) => setForm({ email, password: 'password' });

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div className="login-logo-icon">🚌</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>BusTicket System</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Unified Platform</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: '4px', marginBottom: 'var(--space-6)' }}>
          {['login', 'register'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                flex: 1, padding: '8px', border: 'none', borderRadius: 'var(--radius-sm)',
                background: tab === t ? 'var(--bg-card)' : 'transparent',
                color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)',
                fontWeight: 600, fontSize: '0.875rem', transition: 'all 0.2s',
                boxShadow: tab === t ? 'var(--shadow-sm)' : 'none',
              }}>
              {t === 'login' ? '🔑 Sign In' : '✨ Register'}
            </button>
          ))}
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" required placeholder="your@email.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" required placeholder="••••••••"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? <span className="spinner" style={{width:18,height:18}} /> : '🚀 Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" required placeholder="John Doe"
                value={regForm.name} onChange={e => setRegForm({...regForm, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" required placeholder="your@email.com"
                value={regForm.email} onChange={e => setRegForm({...regForm, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" placeholder="01700000000"
                value={regForm.phone} onChange={e => setRegForm({...regForm, phone: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" required placeholder="Min 8 characters"
                value={regForm.password} onChange={e => setRegForm({...regForm, password: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-input" type="password" required placeholder="Repeat password"
                value={regForm.password_confirmation} onChange={e => setRegForm({...regForm, password_confirmation: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
              {loading ? <span className="spinner" style={{width:18,height:18}} /> : '✨ Create Account'}
            </button>
          </form>
        )}

        {tab === 'login' && (
          <div style={{ marginTop: 'var(--space-6)' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: 'var(--space-3)' }}>
              — DEMO ACCOUNTS (password: password) —
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)' }}>
              {demoAccounts.map(acc => (
                <button key={acc.role} onClick={() => fillDemo(acc.email)}
                  style={{
                    background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)', padding: '8px 10px', cursor: 'pointer',
                    textAlign: 'left', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => e.target.style.borderColor = 'var(--border-active)'}
                  onMouseLeave={e => e.target.style.borderColor = 'var(--border-subtle)'}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-primary)' }}>{acc.role}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{acc.email}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 'var(--space-5)' }}>
          <Link to="/" style={{ color: 'var(--brand-light)' }}>← Back to home</Link>
        </p>
      </div>
    </div>
  );
}
