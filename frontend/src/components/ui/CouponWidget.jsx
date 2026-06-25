import React, { useState, useEffect } from 'react';
import api from '../../api/axios';

const CouponWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(null);
  const [coupons, setCoupons] = useState([]);

  const pastelColors = [
    { bg: '#ffedd5', border: '#fdba74' },
    { bg: '#dcfce7', border: '#86efac' },
    { bg: '#e0e7ff', border: '#a5b4fc' },
    { bg: '#fce7f3', border: '#f9a8d4' },
    { bg: '#fef3c7', border: '#fcd34d' }
  ];

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await api.get('/coupons');
        if (res.data.success) {
          const mapped = res.data.data.map((c, i) => {
            const colorObj = pastelColors[i % pastelColors.length];
            return {
              code: c.coupon_code,
              desc: c.description || `${c.discount_percentage}% off (Min ₹${c.min_order_amount})`,
              color: colorObj.bg,
              border: colorObj.border
            };
          });
          setCoupons(mapped);
        }
      } catch (err) {
        console.error('Failed to fetch coupons', err);
      }
    };
    fetchCoupons();
  }, []);

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div style={{ position: 'fixed', right: 0, top: '50%', transform: 'translateY(-50%)', zIndex: 1000, display: 'flex', alignItems: 'center' }}>
      
      {/* Toggle Button */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: 'var(--primary)', color: '#fff',
          padding: '1rem 0.5rem', writingMode: 'vertical-rl', textOrientation: 'mixed',
          cursor: 'pointer', borderTopLeftRadius: '8px', borderBottomLeftRadius: '8px',
          fontWeight: 'bold', boxShadow: '-2px 0 10px rgba(0,0,0,0.1)', letterSpacing: '1px'
        }}
      >
        🎟️ OFFERS
      </div>

      {/* Slide-out Panel */}
      <div style={{
        background: '#fff', width: isOpen ? '280px' : '0', overflow: 'hidden',
        transition: 'width 0.3s ease', height: 'auto', maxHeight: '400px',
        boxShadow: '-5px 0 15px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column'
      }}>
        <div style={{ padding: '1.5rem', width: '280px' }}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.2rem', color: '#333' }}>Active Coupons</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {coupons.map((c, i) => (
              <div key={i} style={{ background: c.color, border: `1px dashed ${c.border}`, padding: '1rem', borderRadius: '8px', position: 'relative' }}>
                <p style={{ margin: '0 0 0.5rem', fontSize: '0.85rem', color: '#555' }}>{c.desc}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '1px', color: '#333' }}>{c.code}</span>
                  <button 
                    onClick={() => copyToClipboard(c.code)}
                    style={{ background: '#fff', border: `1px solid ${c.border}`, borderRadius: '4px', padding: '0.3rem 0.6rem', fontSize: '0.8rem', cursor: 'pointer', fontWeight: '500' }}
                  >
                    {copied === c.code ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CouponWidget;
