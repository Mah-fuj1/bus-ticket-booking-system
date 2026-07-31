import { useState } from 'react';
import toast from 'react-hot-toast';

export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    subject: '',
    details: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.mobile || !formData.subject || !formData.details) {
      toast.error('Please fill in all required fields.');
      return;
    }
    // Simulate sending feedback
    toast.success('Thank you for your feedback! We will get back to you soon.');
    setFormData({ name: '', email: '', mobile: '', subject: '', details: '' });
  };

  return (
    <div className="fade-in container" style={{ maxWidth: '1000px', padding: 'var(--space-12) var(--space-4)' }}>
      <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--space-2)' }}>Contact Us</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>We're here to help and answer any questions you might have.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 'var(--space-10)' }}>
        {/* Left Column: Help Center Info */}
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', borderBottom: '1px dashed var(--border-subtle)', paddingBottom: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
            Help Center
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--text-muted)' }}>📍</span>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Address : </span>
                BusTicket System Pvt. Ltd, 63 DIT Road, Malibagh, Dhaka-1217
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--text-muted)' }}>📞</span>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Call Center: </span>
                +880 1234-567890
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Feedback Form */}
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', borderBottom: '1px dashed var(--border-subtle)', paddingBottom: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
            Send us your Feedback !
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <input 
                type="text" 
                className="input" 
                placeholder="Full Name *" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
            <div>
              <input 
                type="email" 
                className="input" 
                placeholder="Email *" 
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
            <div>
              <input 
                type="tel" 
                className="input" 
                placeholder="Mobile *" 
                value={formData.mobile}
                onChange={e => setFormData({...formData, mobile: e.target.value})}
                required
              />
            </div>
            <div>
              <input 
                type="text" 
                className="input" 
                placeholder="Subject *" 
                value={formData.subject}
                onChange={e => setFormData({...formData, subject: e.target.value})}
                required
              />
            </div>
            <div>
              <textarea 
                className="input" 
                placeholder="Details *" 
                rows="4"
                value={formData.details}
                onChange={e => setFormData({...formData, details: e.target.value})}
                required
                style={{ resize: 'vertical' }}
              />
            </div>
            
            <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-2)' }}>
              <button 
                type="button" 
                className="btn btn-danger" 
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                onClick={() => setFormData({ name: '', email: '', mobile: '', subject: '', details: '' })}
              >
                ✕ Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-success" 
                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                ➤ Send
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
