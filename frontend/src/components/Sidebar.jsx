import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const navConfig = {
  super_admin: [
    { section: 'Overview', links: [
      { to: '/dashboard', icon: '📊', label: 'Dashboard' },
      { to: '/reports', icon: '📈', label: 'Reports' },
    ]},
    { section: 'Management', links: [
      { to: '/users', icon: '👥', label: 'Users' },
      { to: '/buses', icon: '🚌', label: 'Fleet' },
      { to: '/routes', icon: '🗺️', label: 'Routes' },
      { to: '/trips', icon: '📅', label: 'Trips' },
    ]},
    { section: 'Operations', links: [
      { to: '/tickets', icon: '🎫', label: 'Tickets' },
      { to: '/cancellations', icon: '❌', label: 'Cancellations', badge: true },
      { to: '/settings', icon: '⚙️', label: 'Settings' },
    ]},
  ],
  admin: [
    { section: 'Overview', links: [
      { to: '/dashboard', icon: '📊', label: 'Dashboard' },
      { to: '/reports', icon: '📈', label: 'Reports' },
    ]},
    { section: 'Fleet & Routes', links: [
      { to: '/buses', icon: '🚌', label: 'Fleet' },
      { to: '/routes', icon: '🗺️', label: 'Routes' },
      { to: '/trips', icon: '📅', label: 'Trips' },
    ]},
    { section: 'Financials', links: [
      { to: '/tickets', icon: '🎫', label: 'Tickets' },
      { to: '/cancellations', icon: '❌', label: 'Cancellations', badge: true },
    ]},
  ],
  receptionist: [
    { section: 'Counter', links: [
      { to: '/trips', icon: '📅', label: 'Trips' },
      { to: '/tickets', icon: '🎫', label: 'Tickets' },
      { to: '/tickets/scan', icon: '📷', label: 'QR Scanner' },
      { to: '/cancellations', icon: '❌', label: 'Cancellations' },
    ]},
  ],
  passenger: [
    { section: 'My Travel', links: [
      { to: '/search', icon: '🔍', label: 'Search Trips' },
      { to: '/my-tickets', icon: '🎫', label: 'My Tickets' },
    ]},
    { section: 'Account', links: [
      { to: '/profile', icon: '👤', label: 'My Profile' },
    ]},
  ],
  guest: [
    { section: 'Welcome', links: [
      { to: '/search', icon: '🔍', label: 'Search Trips' },
      { to: '/login', icon: '🔑', label: 'Sign In / Register' },
    ]},
  ],
};

export default function Sidebar({ pendingCount = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const sections = user ? (navConfig[user.role] || []) : navConfig['guest'];
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '👋';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
        <div className="sidebar-logo-icon">🚌</div>
        <div>
          <div className="sidebar-logo-text">BusTicket</div>
          <div className="sidebar-logo-sub">Management System</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {sections.map(section => (
          <div key={section.section}>
            <div className="sidebar-section-label">{section.section}</div>
            {section.links.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <span className="icon">{link.icon}</span>
                <span>{link.label}</span>
                {link.badge && pendingCount > 0 && (
                  <span className="sidebar-badge">{pendingCount}</span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {user ? (
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-role">{user.role.replace('_', ' ')}</div>
            </div>
            <button className="sidebar-logout-btn" onClick={handleLogout} title="Logout">⏻</button>
          </div>
        </div>
      ) : (
        <div className="sidebar-footer">
          <div className="sidebar-user" style={{ justifyContent: 'center', cursor: 'pointer' }} onClick={() => navigate('/login')}>
            <div className="sidebar-avatar">👋</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">Welcome!</div>
              <div className="sidebar-user-role" style={{ color: 'var(--brand-light)' }}>Sign In to book</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
