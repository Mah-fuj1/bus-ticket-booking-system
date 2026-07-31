import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function ScannerPage() {
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [manualToken, setManualToken] = useState('');
  const scannerRef = useRef(null);
  const scannerInstance = useRef(null);

  const processToken = async (token) => {
    setScanning(true);
    try {
      const { data } = await api.post('/tickets/scan', { qr_token: token });
      setResult(data);
      if (data.valid) toast.success(data.message);
      else toast.error(data.message);
    } catch (err) {
      const d = err.response?.data;
      setResult(d || { valid: false, message: 'Scan failed', alert: 'danger' });
      toast.error(d?.message || 'Invalid QR code');
    } finally { setScanning(false); }
  };

  useEffect(() => {
    if (scannerRef.current && !scannerInstance.current) {
      scannerInstance.current = new Html5QrcodeScanner('qr-reader', {
        fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1,
      });
      scannerInstance.current.render(
        (text) => {
          processToken(text);
          scannerInstance.current?.pause(true);
        },
        (err) => {}
      );
    }
    return () => {
      scannerInstance.current?.clear().catch(() => {});
      scannerInstance.current = null;
    };
  }, []);

  const resetScan = () => {
    setResult(null);
    setManualToken('');
    scannerInstance.current?.resume();
  };

  const alertColor = {
    success: 'var(--accent-emerald)',
    danger: 'var(--accent-rose)',
    warning: 'var(--accent-amber)',
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>📷 QR Code Scanner</h1>
          <p>Scan passenger QR codes to confirm boarding</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        {/* Camera Scanner */}
        <div className="card">
          <div className="card-header"><span className="card-title">📸 Camera Scan</span></div>
          <div id="qr-reader" ref={scannerRef} style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }} />
          {result && (
            <button className="btn btn-secondary w-full mt-4" onClick={resetScan}>
              🔄 Scan Another
            </button>
          )}
        </div>

        {/* Manual Entry & Result */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          {/* Manual Entry */}
          <div className="card">
            <div className="card-header"><span className="card-title">⌨️ Manual Token Entry</span></div>
            <div className="form-group">
              <label className="form-label">QR Token</label>
              <input className="form-input mono" placeholder="Paste QR token here..."
                value={manualToken} onChange={e => setManualToken(e.target.value)} />
            </div>
            <button className="btn btn-primary w-full" disabled={!manualToken || scanning}
              onClick={() => processToken(manualToken)}>
              {scanning ? <><span className="spinner" style={{width:16,height:16}} /> Checking...</> : '✅ Verify Ticket'}
            </button>
          </div>

          {/* Scan Result */}
          {result && (
            <div className="card slide-up" style={{ borderColor: alertColor[result.alert] + '50', background: alertColor[result.alert] + '08' }}>
              <div style={{ textAlign: 'center', padding: 'var(--space-4)' }}>
                <div style={{ fontSize: '3rem', marginBottom: 'var(--space-3)' }}>
                  {result.valid ? '✅' : result.alert === 'warning' ? '⚠️' : '❌'}
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: alertColor[result.alert], marginBottom: 'var(--space-3)' }}>
                  {result.message}
                </div>
                {result.ticket && (
                  <div style={{ textAlign: 'left', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4)' }}>
                    {[
                      ['Ticket #', result.ticket.ticket_number],
                      ['Passenger', result.ticket.passenger?.name || result.ticket.passenger_name],
                      ['Route', `${result.ticket.trip?.route?.origin} → ${result.ticket.trip?.route?.destination}`],
                      ['Seats', result.ticket.seats?.map(s => s.seat_number).join(', ')],
                      ['Departure', result.ticket.trip?.departure_at ? new Date(result.ticket.trip.departure_at).toLocaleString() : '-'],
                      ['Status', result.ticket.status],
                    ].map(([l, v]) => (
                      <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.875rem' }}>
                        <span className="text-muted">{l}</span>
                        <span className="font-semibold">{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 'var(--space-3)' }}>📋 Instructions</div>
            {[
              ['✅', 'Green', 'Valid ticket — passenger may board'],
              ['⚠️', 'Yellow', 'Already boarded — duplicate scan'],
              ['❌', 'Red', 'Invalid or cancelled ticket — deny boarding'],
            ].map(([icon, color, desc]) => (
              <div key={color} style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-3)', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.2rem' }}>{icon}</span>
                <div>
                  <div className="font-semibold" style={{ fontSize: '0.875rem' }}>{color} Alert</div>
                  <div className="text-secondary text-sm">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
