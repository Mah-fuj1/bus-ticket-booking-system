import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function LandingPage() {
  const [search, setSearch] = useState({ origin: '', destination: '', date: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.origin || !search.destination || !search.date) {
      toast.error('Please fill in all search fields');
      return;
    }
    navigate(`/search?origin=${encodeURIComponent(search.origin)}&destination=${encodeURIComponent(search.destination)}&date=${search.date}&type=${search.type}`);
  };


  return (
    <div className="landing-hero">
      {/* Hero Content */}
      <div className="hero-content">
        <div className="hero-badge">✨ #1 Bus Booking Platform in Bangladesh</div>
        <h1 className="hero-title">
          Travel Smarter,<br />
          <span className="gradient-text">Book Faster.</span>
        </h1>
        <p className="hero-desc">
          Reserve seats, scan QR codes, track buses in real-time, and manage your entire journey — all in one platform.
        </p>

        <div className="hero-search-card slide-up">
          <form onSubmit={handleSearch}>
            <div style={{ marginBottom: 'var(--space-3)', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              🔍 FIND YOUR BUS
            </div>

            <datalist id="city-list">
              {['Dhaka', 'Chittagong', 'Sylhet', "Cox's Bazar", 'Khulna', 'Rajshahi', 'Barisal', 'Rangpur', 'Comilla', 'Bogra', 'Satkhira'].map(city => (
                <option key={city} value={city} />
              ))}
            </datalist>

            <div className="hero-search-grid">
              <input
                className="hero-search-input"
                placeholder="🚩 From (e.g. Dhaka)"
                list="city-list"
                value={search.origin}
                onChange={e => setSearch({...search, origin: e.target.value})}
              />
              <input
                className="hero-search-input"
                placeholder="📍 To (e.g. Chittagong)"
                list="city-list"
                value={search.destination}
                onChange={e => setSearch({...search, destination: e.target.value})}
              />
              <input
                type="date"
                className="hero-search-input"
                style={{ colorScheme: 'dark' }}
                value={search.date}
                onChange={e => setSearch({...search, date: e.target.value})}
              />
              <select
                className="hero-search-input"
                value={search.type}
                onChange={e => setSearch({...search, type: e.target.value})}
                style={{ appearance: 'none', cursor: 'pointer' }}
              >
                <option value="">Any Type</option>
                <option value="AC">❄️ AC</option>
                <option value="Non-AC">🚌 Non-AC</option>
              </select>
              <button type="submit" className="btn btn-primary btn-lg">Search →</button>
            </div>
          </form>

          <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-4)', flexWrap: 'wrap' }}>
            {['Dhaka → Chittagong', 'Dhaka → Sylhet', "Dhaka → Cox's Bazar"].map(route => {
              const [from, to] = route.split(' → ');
              return (
                <button key={route}
                  className="tag"
                  style={{ cursor: 'pointer', fontSize: '0.78rem' }}
                  onClick={() => setSearch({...search, origin: from, destination: to})}>
                  {route}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Popular Bus Routes */}
      <div className="popular-routes-section" style={{ padding: 'var(--space-10) 0', background: 'var(--bg-base)' }}>
        <div className="container">
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 600, borderBottom: '2px solid var(--accent-rose)', display: 'inline-block', paddingBottom: '4px' }}>Popular Bus Routes</h2>
          </div>
          
          <div className="popular-routes-grid">
            {[
              { fromCode: 'DHK', from: 'DHAKA', toCode: 'CTG', to: 'CHITTAGONG' },
              { fromCode: 'CTG', from: 'CHITTAGONG', toCode: 'DHK', to: 'DHAKA' },
              { fromCode: 'DHK', from: 'DHAKA', toCode: 'KHL', to: 'KHULNA' },
              { fromCode: 'KHL', from: 'KHULNA', toCode: 'DHK', to: 'DHAKA' },
              { fromCode: 'DHK', from: 'DHAKA', toCode: 'SAT', to: 'SATKHIRA' },
              { fromCode: 'SAT', from: 'SATKHIRA', toCode: 'DHK', to: 'DHAKA' },
            ].map((route, i) => (
              <div 
                key={i} 
                className="route-card"
                onClick={() => {
                  setSearch({ ...search, origin: route.from, destination: route.to });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <div className="route-city left">
                  <div className="route-code">{route.fromCode}</div>
                  <div className="route-name">{route.from}</div>
                </div>
                <div className="route-divider">
                  <div className="route-icon">🚌</div>
                </div>
                <div className="route-city right">
                  <div className="route-code">{route.toCode}</div>
                  <div className="route-name">{route.to}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="features-strip">
        <div className="container">
          <div className="features-grid">
            
            {/* Feature 1 */}
            <div className="feature-item interactive" onClick={() => toast('This feature is currently in development and will be available soon!', { icon: '🚧' })}>
              <div className="feature-icon stat-icon brand">🎫</div>
              <div className="feature-title">Instant E-Ticket</div>
              <div className="feature-desc">QR-coded tickets delivered instantly</div>
            </div>

            {/* Feature 2 */}
            <div className="feature-item interactive" onClick={() => toast('This feature is currently in development and will be available soon!', { icon: '🚧' })}>
              <div className="feature-icon stat-icon emerald">💺</div>
              <div className="feature-title">Seat Selection</div>
              <div className="feature-desc">Choose your preferred seat visually</div>
            </div>

            {/* Feature 3 */}
            <div className="feature-item interactive" onClick={() => { navigate('/gps'); toast('Welcome to Live GPS Tracking!'); }}>
              <div className="feature-icon stat-icon amber">📍</div>
              <div className="feature-title">Live GPS</div>
              <div className="feature-desc">Track your bus in real-time</div>
            </div>

            {/* Feature 4 */}
            <div className="feature-item interactive" onClick={() => toast('This feature is currently in development and will be available soon!', { icon: '🚧' })}>
              <div className="feature-icon stat-icon purple">💳</div>
              <div className="feature-title">Secure Payment</div>
              <div className="feature-desc">bKash, Card & more gateways</div>
            </div>

            {/* Feature 5 */}
            <div className="feature-item interactive" onClick={() => toast('This feature is currently in development and will be available soon!', { icon: '🚧' })}>
              <div className="feature-icon stat-icon cyan">✉️</div>
              <div className="feature-title">Email Alerts</div>
              <div className="feature-desc">Instant confirmation emails</div>
            </div>

            {/* Feature 6 */}
            <div className="feature-item interactive" onClick={() => toast('This feature is currently in development and will be available soon!', { icon: '🚧' })}>
              <div className="feature-icon stat-icon rose">🔄</div>
              <div className="feature-title">Easy Refunds</div>
              <div className="feature-desc">Hassle-free cancellation policy</div>
            </div>

          </div>
        </div>
      </div>

      {/* Stats Strip */}
      <div style={{ background: 'var(--bg-card)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', padding: 'var(--space-8) 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-6)', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-2)' }}>👨‍👩‍👧‍👦</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-primary)' }}>5,000+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Happy passengers</div>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-2)' }}>📍</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-primary)' }}>5+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Districts Covered</div>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-2)' }}>🚌</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-primary)' }}>20+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Buses active</div>
            </div>
            <div>
              <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-2)' }}>🎫</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-primary)' }}>150+</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Tickets booked everyday</div>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="testimonials-section" style={{ padding: 'var(--space-12) 0', background: 'var(--bg-base)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Here's what a few of our passengers</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>have said about us</p>
          </div>
          
          <div className="testimonials-grid">
            {[
              {
                text: "BusTicket System has completely changed how I travel. The instant QR code ticketing is a lifesaver, and the live GPS tracking means I never miss my bus!",
                name: "Sarah Rahman",
                avatar: "https://i.pravatar.cc/150?u=sarah",
              },
              {
                text: "A very well-known and reputable operator in our country's bus transport sector. They have been providing highly efficient and neat passenger service right from the beginning.",
                name: "Fardin M Slam",
                avatar: "https://i.pravatar.cc/150?u=fardin",
              },
              {
                text: "The easiest and most seamless booking experience I've ever had. Choosing my own seat visually makes long trips so much more comfortable.",
                name: "Tariqul Islam",
                avatar: "https://i.pravatar.cc/150?u=tariqul",
              },
              {
                text: "Excellent bus and passenger service. The double-decker buses are fantastic, and the staff's behavior is very commendable. My regular companion for returning home.",
                name: "Rakibul Hasan Jehan",
                avatar: "https://i.pravatar.cc/150?u=rakibul",
              }
            ].map((t, i) => (
              <div key={i} className="card testimonial-card">
                <div className="testimonial-text">“{t.text}”</div>
                <div className="testimonial-footer">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <img src={t.avatar} alt={t.name} className="testimonial-avatar" />
                    <span className="testimonial-name">{t.name}</span>
                  </div>
                  <div className="testimonial-stars">★★★★★</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
