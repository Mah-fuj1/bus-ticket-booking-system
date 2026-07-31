import { useAuth } from '../contexts/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>My Profile</h1>
          <p>Manage your personal information and preferences.</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <div className="card-header">
          <span className="card-title">👤 Profile Details</span>
        </div>
        <div style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)', paddingBottom: 'var(--space-6)', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ 
              width: '80px', height: '80px', borderRadius: '50%', 
              background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-light))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: 'bold', color: 'white'
            }}>
              {user?.name?.charAt(0).toUpperCase() || '👤'}
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: 'var(--space-1)' }}>{user?.name}</h2>
              <span className="badge badge-primary">{user?.role?.replace('_', ' ').toUpperCase()}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 'var(--space-1)' }}>Full Name</label>
              <div style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{user?.name}</div>
            </div>
            
            <div>
              <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 'var(--space-1)' }}>Email Address</label>
              <div style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{user?.email}</div>
            </div>

            <div>
              <label style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 'var(--space-1)' }}>Account Status</label>
              <div style={{ color: 'var(--emerald)', fontWeight: 600 }}>Active ✓</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
