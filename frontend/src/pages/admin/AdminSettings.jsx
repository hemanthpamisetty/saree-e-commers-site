import React, { useState, useEffect } from 'react';
import { Store, CreditCard, Truck, Bell, Save, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('store');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  // Unified settings state matching backend
  const [settings, setSettings] = useState({
    storeName: '', supportEmail: '', supportPhone: '', storeAddress: '', currency: 'INR (₹)',
    enableCOD: true, enableUPI: true, razorpayKey: '',
    flatRate: 150, freeShippingThreshold: 2000, deliveryDaysMin: 3, deliveryDaysMax: 7,
    aboutUsContent: '', contactUsContent: ''
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get('/settings');
      if (res.data.success && res.data.data) {
        setSettings(prev => ({ ...prev, ...res.data.data }));
      }
    } catch (err) {
      console.error('Failed to load settings', err);
      toast.error('Failed to load settings. Make sure backend is restarted.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', settings);
      toast.success('Settings saved successfully!');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const s = {
    page: { padding: '2rem', maxWidth: '1000px', margin: '0 auto' },
    header: { marginBottom: '2rem' },
    title: { margin: 0, fontSize: '1.5rem' },
    subtitle: { margin: '0.3rem 0 0', color: '#888', fontSize: '0.9rem' },
    layout: { display: 'flex', gap: '2rem', alignItems: 'flex-start' },
    sidebar: { width: '220px', background: '#fff', borderRadius: '12px', padding: '1rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' },
    tab: (active) => ({
      display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.8rem 1rem',
      borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', fontWeight: '500', fontSize: '0.9rem',
      background: active ? '#fff0f0' : 'transparent',
      color: active ? '#8b0000' : '#555',
      marginBottom: '0.2rem'
    }),
    content: { flex: 1, background: '#fff', borderRadius: '12px', padding: '2rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' },
    sectionTitle: { margin: '0 0 1.5rem', fontSize: '1.2rem', color: '#333', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.8rem' },
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' },
    formGroup: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
    label: { fontSize: '0.85rem', fontWeight: '600', color: '#555' },
    input: { padding: '0.7rem 1rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '0.95rem', outline: 'none', transition: 'border 0.2s' },
    checkbox: { display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.95rem', color: '#444' },
    btnPrimary: { display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#8b0000', color: '#fff', padding: '0.8rem 1.5rem', borderRadius: '8px', fontWeight: '600', fontSize: '0.95rem', cursor: 'pointer', border: 'none', marginTop: '2rem', transition: 'opacity 0.2s' }
  };

  const tabs = [
    { id: 'store', label: 'Store Details', icon: Store },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'pages', label: 'Pages (About/Contact)', icon: FileText },
    { id: 'notifications', label: 'Notifications', icon: Bell }
  ];

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading Settings...</div>;

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2 style={s.title}>Settings</h2>
        <p style={s.subtitle}>Manage your store preferences and configurations</p>
      </div>

      <div className="responsive-flex-col" style={s.layout}>
        <div style={s.sidebar}>
          {tabs.map(tab => (
            <div key={tab.id} style={s.tab(activeTab === tab.id)} onClick={() => setActiveTab(tab.id)}>
              <tab.icon size={18} />
              {tab.label}
            </div>
          ))}
        </div>

        <div style={s.content}>
          <form onSubmit={handleSave}>
            
            {activeTab === 'store' && (
              <>
                <h3 style={s.sectionTitle}><Store size={20} color="#8b0000" /> Store Details</h3>
                <div className="responsive-grid-2" style={s.formGrid}>
                  <div style={{ ...s.formGroup, gridColumn: '1 / -1' }}>
                    <label style={s.label}>Store Name</label>
                    <input style={s.input} value={settings.storeName} onChange={e => handleChange('storeName', e.target.value)} required />
                  </div>
                  <div style={s.formGroup}>
                    <label style={s.label}>Support Email</label>
                    <input style={s.input} type="email" value={settings.supportEmail} onChange={e => handleChange('supportEmail', e.target.value)} required />
                  </div>
                  <div style={s.formGroup}>
                    <label style={s.label}>Support Phone</label>
                    <input style={s.input} value={settings.supportPhone} onChange={e => handleChange('supportPhone', e.target.value)} required />
                  </div>
                  <div style={{ ...s.formGroup, gridColumn: '1 / -1' }}>
                    <label style={s.label}>Store Address</label>
                    <textarea style={{ ...s.input, minHeight: '80px', resize: 'vertical' }} value={settings.storeAddress} onChange={e => handleChange('storeAddress', e.target.value)} required />
                  </div>
                  <div style={s.formGroup}>
                    <label style={s.label}>Currency</label>
                    <select style={s.input} value={settings.currency} onChange={e => handleChange('currency', e.target.value)}>
                      <option value="INR (₹)">INR (₹) - Indian Rupee</option>
                      <option value="USD ($)">USD ($) - US Dollar</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'payment' && (
              <>
                <h3 style={s.sectionTitle}><CreditCard size={20} color="#8b0000" /> Payment Methods</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <label style={s.checkbox}>
                    <input type="checkbox" checked={settings.enableCOD} onChange={e => handleChange('enableCOD', e.target.checked)} style={{ width: '18px', height: '18px' }} />
                    Enable Cash on Delivery (COD)
                  </label>
                  <label style={s.checkbox}>
                    <input type="checkbox" checked={settings.enableUPI} onChange={e => handleChange('enableUPI', e.target.checked)} style={{ width: '18px', height: '18px' }} />
                    Enable UPI & Cards (Razorpay)
                  </label>
                  <div style={{ ...s.formGroup, marginTop: '1rem', maxWidth: '400px' }}>
                    <label style={s.label}>Razorpay Live Key</label>
                    <input style={s.input} type="password" value={settings.razorpayKey} onChange={e => handleChange('razorpayKey', e.target.value)} />
                    <span style={{ fontSize: '0.8rem', color: '#888' }}>Required if UPI/Cards is enabled.</span>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'shipping' && (
              <>
                <h3 style={s.sectionTitle}><Truck size={20} color="#8b0000" /> Shipping Rules</h3>
                <div className="responsive-grid-2" style={s.formGrid}>
                  <div style={s.formGroup}>
                    <label style={s.label}>Flat Shipping Rate (₹)</label>
                    <input style={s.input} type="number" value={settings.flatRate} onChange={e => handleChange('flatRate', Number(e.target.value))} required />
                  </div>
                  <div style={s.formGroup}>
                    <label style={s.label}>Free Shipping Threshold (₹)</label>
                    <input style={s.input} type="number" value={settings.freeShippingThreshold} onChange={e => handleChange('freeShippingThreshold', Number(e.target.value))} required />
                  </div>
                  <div style={s.formGroup}>
                    <label style={s.label}>Est. Delivery Min Days</label>
                    <input style={s.input} type="number" value={settings.deliveryDaysMin} onChange={e => handleChange('deliveryDaysMin', Number(e.target.value))} required />
                  </div>
                  <div style={s.formGroup}>
                    <label style={s.label}>Est. Delivery Max Days</label>
                    <input style={s.input} type="number" value={settings.deliveryDaysMax} onChange={e => handleChange('deliveryDaysMax', Number(e.target.value))} required />
                  </div>
                </div>
              </>
            )}

            {activeTab === 'pages' && (
              <>
                <h3 style={s.sectionTitle}><FileText size={20} color="#8b0000" /> Page Contents</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                  <div style={s.formGroup}>
                    <label style={s.label}>"About Us" Page Content (HTML supported)</label>
                    <textarea 
                      style={{ ...s.input, minHeight: '200px', resize: 'vertical', fontFamily: 'monospace' }} 
                      value={settings.aboutUsContent} 
                      onChange={e => handleChange('aboutUsContent', e.target.value)} 
                    />
                  </div>
                  <div style={s.formGroup}>
                    <label style={s.label}>"Contact Us" Page Content (HTML supported)</label>
                    <textarea 
                      style={{ ...s.input, minHeight: '200px', resize: 'vertical', fontFamily: 'monospace' }} 
                      value={settings.contactUsContent} 
                      onChange={e => handleChange('contactUsContent', e.target.value)} 
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === 'notifications' && (
              <>
                <h3 style={s.sectionTitle}><Bell size={20} color="#8b0000" /> Email Notifications</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1rem' }}>Select which emails to send to customers automatically:</p>
                  <label style={s.checkbox}><input type="checkbox" defaultChecked style={{ width: '18px', height: '18px' }} /> Order Confirmation</label>
                  <label style={s.checkbox}><input type="checkbox" defaultChecked style={{ width: '18px', height: '18px' }} /> Order Shipped</label>
                </div>
              </>
            )}

            <button type="submit" disabled={saving} style={{ ...s.btnPrimary, opacity: saving ? 0.7 : 1 }}>
              <Save size={18} /> {saving ? 'Saving Changes...' : 'Save Settings'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
