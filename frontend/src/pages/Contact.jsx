import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const Contact = () => {
  const [settings, setSettings] = useState({
    storeAddress: '30-321, Balaji Nagar, Dharmavaram, Andhera Pradesh - 515671',
    supportPhone: '+91 98855 01429',
    supportEmail: 'srivenkateshwarasarees11@gmail.com',
    storeName: 'Sri Venkateshwara Sarees'
  });
  const [loading, setLoading] = useState(true);

  // Form state
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data.success && res.data.data) {
          setSettings(prev => ({ ...prev, ...res.data.data }));
        }
      } catch (err) {
        console.error('Failed to load contact settings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
    window.scrollTo(0,0);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post('/messages', formData);
      toast.success('Your message has been sent successfully! We will get back to you soon.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const s = {
    page: { padding: '4rem 0', background: '#fafbfc' },
    header: { textAlign: 'center', marginBottom: '4rem' },
    title: { fontSize: '2.5rem', color: '#111', marginBottom: '1rem', fontFamily: 'var(--font-heading)' },
    subtitle: { color: '#666', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem', alignItems: 'start' },
    card: { background: '#fff', padding: '2.5rem', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' },
    cardTitle: { fontSize: '1.5rem', marginBottom: '1.5rem', color: '#333' },
    infoItem: { display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1.5rem' },
    iconBox: { width: '45px', height: '45px', borderRadius: '50%', background: '#fff0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b0000', flexShrink: 0 },
    formGroup: { marginBottom: '1.2rem' },
    label: { display: 'block', fontSize: '0.9rem', fontWeight: '500', color: '#555', marginBottom: '0.5rem' },
    input: { width: '100%', padding: '0.8rem 1rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.95rem', outline: 'none', transition: 'border 0.2s', fontFamily: 'inherit' },
    btn: { width: '100%', padding: '1rem', background: '#8b0000', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', transition: 'background 0.2s' }
  };

  if (loading) return <div style={{ padding: '5rem 0', textAlign: 'center' }}>Loading contact details...</div>;

  return (
    <div style={s.page}>
      <div className="container">
        
        <div style={s.header}>
          <h1 style={s.title}>Get in Touch</h1>
          <p style={s.subtitle}>Have a question about our sarees, shipping, or need help finding the perfect fit? We're here to help!</p>
        </div>

        <div className="responsive-grid-admin" style={s.grid}>
          
          {/* Contact Information (Dynamic from DB) */}
          <div style={s.card}>
            <h2 style={s.cardTitle}>Contact Information</h2>
            
            <div style={s.infoItem}>
              <div style={s.iconBox}><MapPin size={22} /></div>
              <div>
                <h4 style={{ margin: '0 0 0.3rem', color: '#333' }}>Store Address</h4>
                <p style={{ margin: 0, color: '#666', lineHeight: '1.5' }}>{settings.storeAddress}</p>
              </div>
            </div>

            <div style={s.infoItem}>
              <div style={s.iconBox}><Phone size={22} /></div>
              <div>
                <h4 style={{ margin: '0 0 0.3rem', color: '#333' }}>Phone</h4>
                <p style={{ margin: 0, color: '#666' }}>{settings.supportPhone}</p>
              </div>
            </div>

            <div style={s.infoItem}>
              <div style={s.iconBox}><Mail size={22} /></div>
              <div>
                <h4 style={{ margin: '0 0 0.3rem', color: '#333' }}>Email</h4>
                <p style={{ margin: 0, color: '#666' }}>{settings.supportEmail}</p>
              </div>
            </div>

            <div style={s.infoItem}>
              <div style={s.iconBox}><Clock size={22} /></div>
              <div>
                <h4 style={{ margin: '0 0 0.3rem', color: '#333' }}>Business Hours</h4>
                <p style={{ margin: 0, color: '#666' }}>Mon - Sat: 9:00 AM - 8:00 PM<br/>Sunday: Closed</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div style={s.card}>
            <h2 style={s.cardTitle}>Send us a Message</h2>
            <form onSubmit={handleSubmit}>
              <div style={s.formGroup}>
                <label style={s.label}>Your Name</label>
                <input style={s.input} type="text" placeholder="John Doe" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Email Address</label>
                <input style={s.input} type="email" placeholder="john@example.com" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Subject</label>
                <input style={s.input} type="text" placeholder="How can we help?" required value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
              </div>
              <div style={s.formGroup}>
                <label style={s.label}>Message</label>
                <textarea style={{ ...s.input, minHeight: '120px', resize: 'vertical' }} placeholder="Write your message here..." required value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})}></textarea>
              </div>
              <button type="submit" style={{ ...s.btn, opacity: sending ? 0.7 : 1 }} disabled={sending}>
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Contact;
