import { Link, useLocation } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();
  const path = location.pathname;
  
  // Do not show on dashboard/staff routes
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

  if (isDashboardLayout) return null;

  return (
    <footer style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border-subtle)', padding: 'var(--space-12) 0 var(--space-6) 0', marginTop: 'auto' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-8)', marginBottom: 'var(--space-10)' }}>
          
          {/* Column 1: Brand Info */}
          <div style={{ paddingRight: 'var(--space-6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', fontSize: '1.5rem', fontWeight: 800 }}>
              <span>🚌</span>
              <span>BusTicket</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.95rem' }}>
              BusTicket, owned and operated by BusTicket Limited, is Bangladesh's largest online ticket destination, which is committed to making your life convenient, easier and smarter.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-4)', fontSize: '1.1rem' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <li><Link to="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Home</Link></li>
              <li><Link to="/search" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Ticket Search</Link></li>
              <li><Link to="/cancellations" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Cancel Ticket</Link></li>
              <li><Link to="/contact" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Contact Us</Link></li>
              <li><Link to="/login" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Login / Register</Link></li>
            </ul>
          </div>

          {/* Column 3: Information */}
          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: 'var(--space-4)', fontSize: '1.1rem' }}>Information</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <li><Link to="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Privacy Policy</Link></li>
              <li><Link to="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Terms & Conditions</Link></li>
              <li><Link to="/faq" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>FAQ</Link></li>
              <li><Link to="/branches" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Branch Locations</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-6)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            {new Date().getFullYear()} © All Rights Reserved. <strong style={{ color: 'var(--text-primary)' }}>BusTicket System</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', fontSize: '1.2rem', color: 'var(--text-primary)' }}>
            <a href="#" aria-label="Instagram" style={{ color: 'var(--text-secondary)' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></a>
            <a href="#" aria-label="X (Twitter)" style={{ color: 'var(--text-secondary)' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4l11.733 16h4.267l-11.733 -16z"></path><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"></path></svg></a>
            <a href="#" aria-label="Facebook" style={{ color: 'var(--text-secondary)' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
