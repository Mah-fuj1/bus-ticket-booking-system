import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;
  const isDashboardLayout = path.startsWith('/dashboard') || 
                            path.startsWith('/trips') || 
                            path.startsWith('/tickets') || 
                            path.startsWith('/buses') || 
                            path.startsWith('/routes') || 
                            path.startsWith('/users') || 
                            path.startsWith('/reports') || 
                            path.startsWith('/my-tickets') || 
                            path.startsWith('/profile') || 
                            path.startsWith('/gps');

  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 1000, background: 'var(--bg-base)' }}>
      {/* Top Contact Strip */}
      <div style={{ background: 'rgba(0,0,0,0.3)', padding: 'var(--space-2) var(--space-10)', display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-4)', fontSize: '0.75rem', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>📞 +880 1234-567890</span>
        <span style={{ color: 'var(--text-muted)' }}>|</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>✉️ support@busticket.com</span>
      </div>

      {/* Nav (Only show if not in dashboard/staff areas where Sidebar is present) */}
      {!isDashboardLayout && (
        <nav className="hero-nav">
          <div className="hero-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <div className="hero-logo-icon">🚌</div>
            <span>BusTicket</span>
          </div>
          <div className="hero-nav-links">
            <Link to="/" className={`hero-nav-link ${path === '/' ? 'active' : ''}`}>Home</Link>
            <Link to="/search" className={`hero-nav-link ${path === '/search' ? 'active' : ''}`}>Ticket Operation</Link>
            <Link to="/branches" className={`hero-nav-link ${path === '/branches' ? 'active' : ''}`}>Branch Locations</Link>
            <Link to="/contact" className={`hero-nav-link ${path === '/contact' ? 'active' : ''}`}>Contact Us</Link>
            <Link to="/faq" className={`hero-nav-link ${path === '/faq' ? 'active' : ''}`}>FAQ</Link>
            
            <div style={{ width: '1px', height: '20px', background: 'var(--border-subtle)', margin: '0 var(--space-2)' }}></div>
            <Link to="/login" className={`hero-nav-link ${path === '/login' ? 'active' : ''}`}>Login</Link>
            <Link to="/login" className="btn btn-primary btn-sm">Book Now →</Link>
          </div>
        </nav>
      )}
    </div>
  );
}
