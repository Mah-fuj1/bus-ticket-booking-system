import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import api from '../services/api';
import toast from 'react-hot-toast';

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const busIcon = L.divIcon({
  html: '<div style="font-size:28px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5))">🚌</div>',
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

export default function GpsPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [updatingGps, setUpdatingGps] = useState(false);
  const [mockLat, setMockLat] = useState('');
  const [mockLng, setMockLng] = useState('');

  useEffect(() => {
    api.get('/trips?status=departed&page=1').then(r => {
      const all = r.data.data || r.data;
      setTrips(all.filter(t => t.gps_coordinates));
    }).catch(() => toast.error('Failed to load trips')).finally(() => setLoading(false));
    // Simulate GPS updates every 30s
    const interval = setInterval(() => {
      setTrips(prev => prev.map(t => ({
        ...t,
        gps_coordinates: t.gps_coordinates ? {
          lat: t.gps_coordinates.lat + (Math.random() - 0.5) * 0.005,
          lng: t.gps_coordinates.lng + (Math.random() - 0.5) * 0.005,
          updated_at: new Date().toISOString(),
        } : null,
      })));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateGps = async () => {
    if (!selected || !mockLat || !mockLng) { toast.error('Select a trip and enter coordinates'); return; }
    setUpdatingGps(true);
    try {
      await api.patch(`/trips/${selected.id}/gps`, { lat: parseFloat(mockLat), lng: parseFloat(mockLng) });
      setTrips(prev => prev.map(t => t.id === selected.id ? {
        ...t, gps_coordinates: { lat: parseFloat(mockLat), lng: parseFloat(mockLng), updated_at: new Date().toISOString() }
      } : t));
      toast.success('GPS location updated!');
    } catch { toast.error('Failed to update GPS'); }
    finally { setUpdatingGps(false); }
  };

  // Bangladesh center
  const center = [23.8103, 90.4125];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>📍 Live GPS Tracking</h1>
          <p>Real-time bus location monitoring · Updates every 5s (simulated)</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent-emerald)', animation: 'spin 2s linear infinite', boxShadow: '0 0 8px var(--accent-emerald)' }} />
          <span className="text-sm text-success">Live</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 'var(--space-5)' }}>
        {/* Map */}
        <div className="map-container" style={{ height: 560 }}>
          {!loading && (
            <MapContainer center={center} zoom={7} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='© OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {trips.map(trip => trip.gps_coordinates && (
                <Marker key={trip.id} position={[trip.gps_coordinates.lat, trip.gps_coordinates.lng]} icon={busIcon}>
                  <Popup>
                    <div style={{ fontFamily: 'Inter, sans-serif', minWidth: 180 }}>
                      <div style={{ fontWeight: 700, marginBottom: 6 }}>🚌 {trip.bus?.name}</div>
                      <div style={{ fontSize: 13, color: '#475569' }}>
                        {trip.route?.origin} → {trip.route?.destination}
                      </div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                        Updated: {new Date(trip.gps_coordinates.updated_at).toLocaleTimeString()}
                      </div>
                    </div>
                  </Popup>
                  <Circle center={[trip.gps_coordinates.lat, trip.gps_coordinates.lng]} radius={3000} pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.05 }} />
                </Marker>
              ))}
            </MapContainer>
          )}
          {loading && <div className="loading-screen" style={{ height: '100%' }}><div className="spinner" /></div>}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Active Buses */}
          <div className="card" style={{ flex: 1 }}>
            <div className="card-title" style={{ marginBottom: 'var(--space-3)' }}>🚌 Active Buses ({trips.length})</div>
            {trips.length === 0 ? (
              <div className="text-muted text-sm">No buses with GPS data</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
                {trips.map(t => (
                  <button key={t.id}
                    onClick={() => setSelected(t)}
                    style={{
                      textAlign: 'left', padding: 'var(--space-3)', border: `1px solid`,
                      borderColor: selected?.id === t.id ? 'var(--brand-primary)' : 'var(--border-subtle)',
                      background: selected?.id === t.id ? 'rgba(59,130,246,0.08)' : 'var(--bg-elevated)',
                      borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.2s',
                    }}>
                    <div className="font-semibold text-sm">{t.bus?.name}</div>
                    <div className="text-xs text-muted">{t.route?.origin} → {t.route?.destination}</div>
                    {t.gps_coordinates && (
                      <div className="text-xs text-brand">
                        📍 {t.gps_coordinates.lat?.toFixed(4)}, {t.gps_coordinates.lng?.toFixed(4)}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Manual GPS Update (for demo) */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 'var(--space-3)' }}>🛰️ Update GPS (Demo)</div>
            <div className="form-group">
              <label className="form-label">Latitude</label>
              <input className="form-input" placeholder="23.8103" value={mockLat} onChange={e => setMockLat(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Longitude</label>
              <input className="form-input" placeholder="90.4125" value={mockLng} onChange={e => setMockLng(e.target.value)} />
            </div>
            <button className="btn btn-primary w-full btn-sm" onClick={updateGps} disabled={updatingGps || !selected}>
              {updatingGps ? 'Updating...' : '📍 Update Location'}
            </button>
            {!selected && <p className="text-xs text-muted mt-2">Select a bus above first</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
