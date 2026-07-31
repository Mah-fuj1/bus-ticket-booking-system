import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const chartOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#94a3b8', font: { size: 12 }, boxWidth: 12 } },
    tooltip: {
      backgroundColor: '#111d35', borderColor: 'rgba(59,130,246,0.3)', borderWidth: 1,
      titleColor: '#f1f5f9', bodyColor: '#94a3b8', padding: 12,
    },
  },
  scales: {
    x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', font: { size: 11 } } },
    y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', font: { size: 11 } } },
  },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/reports/dashboard'),
      api.get('/reports/revenue?period=month'),
      api.get('/reports/trip-profitability'),
    ]).then(([s, r, t]) => {
      setStats(s.data); setRevenue(r.data); setTrips(t.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const revenueChart = {
    labels: revenue.map(d => d.date || `${d.year}-${String(d.month).padStart(2,'0')}`),
    datasets: [{
      label: 'Revenue (৳)',
      data: revenue.map(d => d.revenue),
      borderColor: '#3b82f6', backgroundColor: 'rgba(59,130,246,0.08)',
      fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#3b82f6',
    }],
  };

  const occupancyChart = {
    labels: trips.slice(0,8).map(t => t.route || `Trip #${t.id}`),
    datasets: [{
      label: 'Occupancy %',
      data: trips.slice(0,8).map(t => t.occupancy),
      backgroundColor: trips.slice(0,8).map((_, i) =>
        ['rgba(59,130,246,0.7)','rgba(16,185,129,0.7)','rgba(245,158,11,0.7)','rgba(168,85,247,0.7)'][i % 4]),
      borderRadius: 6,
    }],
  };

  const statCards = [
    { label: 'Total Revenue', value: `৳${Number(stats?.total_revenue || 0).toLocaleString()}`, icon: '💰', color: 'brand', change: '+12%' },
    { label: "Today's Revenue", value: `৳${Number(stats?.today_revenue || 0).toLocaleString()}`, icon: '📈', color: 'emerald', change: 'Today' },
    { label: 'Total Tickets', value: (stats?.total_tickets || 0).toLocaleString(), icon: '🎫', color: 'purple', change: 'All time' },
    { label: 'Active Trips', value: stats?.active_trips || 0, icon: '🚌', color: 'amber', change: 'Live' },
    { label: 'Total Buses', value: stats?.total_buses || 0, icon: '🚐', color: 'cyan', change: 'Active fleet' },
    { label: 'Pending Cancellations', value: stats?.pending_cancellations || 0, icon: '⏳', color: 'rose', change: 'Needs review' },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.name} · {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid mb-6">
        {statCards.map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-change up">{s.change}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid-2 mb-6">
        <div className="card">
          <div className="card-header">
            <span className="card-title">📊 Revenue Trend (Last 30 Days)</span>
          </div>
          <div style={{ height: 240 }}>
            {revenue.length ? <Line data={revenueChart} options={chartOpts} /> : (
              <div className="empty-state"><div className="empty-icon">📊</div><p>No revenue data yet</p></div>
            )}
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <span className="card-title">💺 Trip Occupancy</span>
          </div>
          <div style={{ height: 240 }}>
            {trips.length ? <Bar data={occupancyChart} options={chartOpts} /> : (
              <div className="empty-state"><div className="empty-icon">💺</div><p>No trip data yet</p></div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Trips Profitability */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">🚌 Recent Trip Profitability</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Route</th><th>Bus</th><th>Departure</th>
                <th>Revenue</th><th>Expenses</th><th>Profit</th><th>Occupancy</th>
              </tr>
            </thead>
            <tbody>
              {trips.length === 0 ? (
                <tr><td colSpan={7} style={{textAlign:'center',padding:'40px',color:'var(--text-muted)'}}>No trips yet</td></tr>
              ) : trips.map(t => (
                <tr key={t.id}>
                  <td><span className="font-semibold">{t.route}</span></td>
                  <td className="text-secondary">{t.bus}</td>
                  <td className="text-secondary">{t.departure_at ? new Date(t.departure_at).toLocaleDateString() : '-'}</td>
                  <td className="text-success">৳{Number(t.revenue).toLocaleString()}</td>
                  <td className="text-danger">৳{Number(t.expenses).toLocaleString()}</td>
                  <td className={t.profit >= 0 ? 'text-success' : 'text-danger'}>
                    <span className="font-bold">৳{Number(t.profit).toLocaleString()}</span>
                  </td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ flex:1, height:6, background:'var(--bg-elevated)', borderRadius:3, overflow:'hidden' }}>
                        <div style={{ width:`${t.occupancy}%`, height:'100%', background:'var(--brand-primary)', borderRadius:3 }} />
                      </div>
                      <span className="text-xs text-muted">{t.occupancy}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
