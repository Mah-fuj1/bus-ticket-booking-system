import { Link } from 'react-router-dom';

export default function FaqPage() {
  const faqData = [
    {
      category: 'Online Booking Related',
      questions: [
        { q: "1. How do I buy a ticket on busticket.com?", a: "You can easily buy a ticket by searching for your origin and destination on our home page, selecting your preferred bus and seats, and completing the secure online payment." },
        { q: "2. Do I have to pay extra when compared to buying the tickets offline?", a: "No, our online tickets are sold at exactly the same price as counter tickets. In fact, we often offer exclusive online discounts!" },
        { q: "3. How does your boarding process work?", a: "Just show up at the designated boarding point 15 minutes before departure and show the digital QR code or SMS confirmation to the bus staff." },
        { q: "4. I've lost my ticket reservation confirmation printout. What do I do now?", a: "Don't worry! You can log into your account to view 'My Tickets' and download a new copy, or just show the SMS confirmation." },
        { q: "5. I have not received the tickets to my email id, what do I do?", a: "Please check your spam/junk folder. If it's not there, you can download it directly from your dashboard or contact our 24/7 support." },
        { q: "6. I did not receive my SMS Ticket confirmation on mobile. Can you re-send it?", a: "Yes, you can click the 'Resend SMS' button from your 'My Tickets' portal, or call our hotline for immediate assistance." }
      ]
    },
    {
      category: 'Cancellation Related',
      questions: [
        { q: "1. Can I cancel my bus ticket?", a: "Yes, you can cancel your ticket according to our cancellation policy (usually up to 6 hours before departure)." },
        { q: "2. How can I cancel my ticket, if I need to?", a: "Log into your account, go to 'Cancellations', select the ticket you wish to cancel, and confirm. Your refund will be processed automatically." },
        { q: "3. Can I partially cancel my ticket?", a: "Yes! If you booked multiple seats, you can choose to cancel specific seats while keeping the others." }
      ]
    },
    {
      category: 'Payments Related',
      questions: [
        { q: "1. What Payment types do you accept?", a: "We accept all major debit/credit cards (Visa, MasterCard), Mobile Banking (bKash, Nagad, Rocket), and internet banking." },
        { q: "2. Can I pay for someone else?", a: "Absolutely. You can enter the passenger's details during booking, but use your own payment method to complete the purchase." }
      ]
    },
    {
      category: 'Refunds Related',
      questions: [
        { q: "1. I have cancelled my booking and when can I get the refund amount? Will the refund be full amount?", a: "Refunds are processed within 3-5 business days. The refund amount depends on our cancellation policy—cancellations made well in advance receive a full refund, while last-minute cancellations may incur a small fee." }
      ]
    },
    {
      category: 'Miscellaneous',
      questions: [
        { q: "1. Are pets allowed on board?", a: "For the comfort and safety of all passengers, pets are unfortunately not allowed on board the buses." },
        { q: "2. Are frozen/raw meat/seafood/fish allowed?", a: "No. Transporting raw meat, seafood, or fish is strictly prohibited to maintain hygiene and prevent odors inside the luggage compartments." }
      ]
    }
  ];

  return (
    <div className="fade-in container" style={{ maxWidth: '900px', padding: 'var(--space-12) var(--space-4)' }}>
      <div style={{ textAlign: 'center', marginBottom: 'var(--space-10)' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: 'var(--space-2)' }}>Frequently Asked Questions</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>Everything you need to know about booking with us</p>
      </div>

      {faqData.map((cat, i) => (
        <div key={i} style={{ marginBottom: 'var(--space-8)' }}>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--brand-light)', marginBottom: 'var(--space-4)', borderBottom: '2px solid var(--border-subtle)', paddingBottom: 'var(--space-2)' }}>
            {cat.category}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {cat.questions.map((item, j) => (
              <details key={j} className="faq-item" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                <summary style={{ padding: 'var(--space-4) var(--space-6)', fontWeight: 600, fontSize: '1.05rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', userSelect: 'none' }}>
                  {item.q}
                  <span style={{ color: 'var(--brand-primary)' }}>▼</span>
                </summary>
                <div style={{ padding: '0 var(--space-6) var(--space-6)', color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      ))}
      
      <div style={{ textAlign: 'center', marginTop: 'var(--space-12)', padding: 'var(--space-8)', background: 'rgba(59, 130, 246, 0.1)', borderRadius: 'var(--radius-lg)' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: 'var(--space-2)' }}>Still have questions?</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>Our support team is available 24/7 to help you.</p>
        <Link to="/" className="btn btn-primary">Contact Support</Link>
      </div>
    </div>
  );
}
