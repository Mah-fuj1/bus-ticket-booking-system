export default function BranchLocationsPage() {
  const locations = [
    {
      city: 'Dhaka',
      branches: [
        { name: 'Malibagh', address: '113 Malibagh DIT Road, Dhaka', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111001' },
        { name: 'Panthapath', address: '13/2 Ayesha Shopping Complex, Dhaka', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111002' },
        { name: 'Kallyanpur', address: '3/1-KA, South Kallyanpur, Dhaka', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111003' },
        { name: 'Sydabad', address: '61/1/B, Brammon Chiron, Sydabad, Dhaka', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111004' },
        { name: 'Arambagh', address: '167/1 Eden Complex, Arambagh, Dhaka', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111005' },
        { name: 'Abdullahpur (Uttara)', address: '7/D, H#20, Sec# 9, Uttara, Dhaka', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111006' },
        { name: 'Gabtoli', address: 'Inter District Bus Terminal, Gabtoli, Mirpur', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111007' }
      ]
    },
    {
      city: 'Chittagong',
      branches: [
        { name: 'Dampara CMP', address: 'Dampara Police Line Road, Chittagong', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111008' }
      ]
    },
    {
      city: "Cox's Bazar",
      branches: [
        { name: 'Kolatoli', address: 'Kolatoli Road, Hotel SeaPalace, Cox\'s Bazar', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111009' }
      ]
    },
    {
      city: 'Jessore',
      branches: [
        { name: 'Monihar', address: 'City College Market, Jessore', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111010' },
        { name: 'Benapole', address: 'Benapole Land Port Area, Jessore', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111011' }
      ]
    },
    {
      city: 'Khulna',
      branches: [
        { name: 'Royal Hotel Mor', address: '35 Royal Hotel Mor, Khulna', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111012' }
      ]
    },
    {
      city: "Other's",
      branches: [
        { name: 'Shatkhira', address: '19/2, South Palashpur, Kaliganj Road, Shatkhira', phone: '+880 1234-567890 (Call Center)', mobile: '+880 1700-111013' }
      ]
    }
  ];

  return (
    <div className="fade-in container" style={{ maxWidth: '1200px', padding: 'var(--space-12) var(--space-4)' }}>
      <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--space-2)' }}>Branch Locations</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>Find your nearest BusTicket counter or contact our regional offices.</p>
      </div>

      {locations.map((region, i) => (
        <div key={i} style={{ marginBottom: 'var(--space-12)' }}>
          <h2 style={{ 
            fontSize: '1.75rem', 
            color: 'var(--brand-light)', 
            marginBottom: 'var(--space-6)', 
            borderBottom: '2px solid var(--accent-rose)', 
            paddingBottom: 'var(--space-2)',
            display: 'inline-block'
          }}>
            {region.city}
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-6)' }}>
            {region.branches.map((branch, j) => (
              <div key={j} className="card" style={{ padding: 'var(--space-5)', borderTop: '3px solid var(--brand-primary)' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: 'var(--space-3)', color: 'var(--text-primary)', borderBottom: '1px dashed var(--border-subtle)', paddingBottom: 'var(--space-2)' }}>
                  {branch.name}
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                  <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--text-muted)' }}>📍</span>
                    <div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Address : </span>
                      {branch.address}
                    </div>
                  </div>
                  
                  {branch.phone && (
                    <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--text-muted)' }}>📞</span>
                      <div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Phone : </span>
                        {branch.phone}
                      </div>
                    </div>
                  )}
                  
                  {branch.mobile && (
                    <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                      <span style={{ color: 'var(--text-muted)' }}>📱</span>
                      <div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Mobile : </span>
                        {branch.mobile}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
