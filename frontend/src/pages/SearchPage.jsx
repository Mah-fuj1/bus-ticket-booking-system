import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

export default function SearchPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState({
    origin: params.get('origin') || '',
    destination: params.get('destination') || '',
    date: params.get('date') || new Date().toISOString().split('T')[0],
    type: params.get('type') || '',
  });

  useEffect(() => {
    if (search.origin && search.destination && search.date) {
      doSearch();
    }
  }, []);

  const doSearch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/trips/search', { params: search });
      let filteredData = data;
      if (search.type) {
        filteredData = data.filter(t => t.bus?.type === search.type);
      }
      setTrips(filteredData);
    } catch { toast.error('Search failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const handleSearch = (e) => { e.preventDefault(); doSearch(); };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', padding: 'var(--space-6)' }}>
      <div className="container">
        {/* Search Bar */}
        <div className="card mb-6">
          <form onSubmit={handleSearch}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr auto', gap: 'var(--space-3)' }}>
              <div>
                <label className="form-label">From</label>
                <input className="form-input" placeholder="Origin city" value={search.origin}
                  onChange={e => setSearch({...search, origin: e.target.value})} />
              </div>
              <div>
                <label className="form-label">To</label>
                <input className="form-input" placeholder="Destination city" value={search.destination}
                  onChange={e => setSearch({...search, destination: e.target.value})} />
              </div>
              <div>
                <label className="form-label">Date</label>
                <input className="form-input" type="date" style={{colorScheme:'dark'}}
                  value={search.date} onChange={e => setSearch({...search, date: e.target.value})} />
              </div>
              <div>
                <label className="form-label">Bus Type</label>
                <select className="form-input" style={{ appearance: 'none' }} value={search.type} onChange={e => setSearch({...search, type: e.target.value})}>
                  <option value="">Any Type</option>
                  <option value="AC">❄️ AC</option>
                  <option value="Non-AC">🚌 Non-AC</option>
                </select>
              </div>
              <div style={{ paddingTop: '24px' }}>
                <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                  {loading ? <span className="spinner" style={{width:18,height:18}} /> : '🔍 Search'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Results */}
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <h2 style={{ fontSize: '1.1rem' }}>
            {loading ? 'Searching...' : `${trips.length} trip${trips.length !== 1 ? 's' : ''} found`}
            {search.origin && search.destination && ` · ${search.origin} → ${search.destination}`}
          </h2>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 100 }} />)}
          </div>
        ) : trips.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🚌</div>
            <div className="empty-title">No trips found</div>
            <div className="empty-desc">Try different dates or routes</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {trips.map(trip => (
              <div key={trip.id} className="trip-card">
                <div style={{ fontSize: '2rem' }}>{trip.bus?.type === 'AC' ? '❄️' : '🚌'}</div>
                <div className="trip-route" style={{ flex: 1 }}>
                  <div className="trip-cities">
                    <span className="trip-city">{trip.route?.origin}</span>
                    <span className="trip-arrow">→</span>
                    <span className="trip-city">{trip.route?.destination}</span>
                  </div>
                  <div className="trip-meta">
                    🕐 {new Date(trip.departure_at).toLocaleString()} · 🚐 {trip.bus?.name} ({trip.bus?.type})
                  </div>
                  <div className="trip-meta" style={{ marginTop: 4 }}>
                    {trip.route?.stops?.length ? `🛑 Stops: ${trip.route.stops.join(' · ')}` : '🟢 Non-stop'}
                  </div>
                </div>
                <div style={{ textAlign: 'right', minWidth: 150 }}>
                  <div className="trip-fare">৳{Number(trip.base_fare).toLocaleString()}</div>
                  <div className="trip-seats">💺 {trip.available_seats} seats left</div>
                  <button
                    className="btn btn-primary btn-sm mt-2"
                    onClick={() => {
                      if (!user) { toast.error('Please log in to book'); navigate('/login'); return; }
                      navigate(`/book/${trip.id}`);
                    }}
                    disabled={trip.available_seats === 0}>
                    {trip.available_seats === 0 ? 'Full 🚫' : 'Book Now →'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
