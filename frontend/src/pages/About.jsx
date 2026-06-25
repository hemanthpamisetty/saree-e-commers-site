import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const About = () => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [storeName, setStoreName] = useState('Our Store');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data.success && res.data.data) {
          setContent(res.data.data.aboutUsContent || '<p>About Us information coming soon.</p>');
          if(res.data.data.storeName) setStoreName(res.data.data.storeName);
        }
      } catch (err) {
        console.error('Failed to load about content', err);
        setContent('<p>Error loading content.</p>');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
    window.scrollTo(0,0);
  }, []);

  const s = {
    hero: {
      background: 'linear-gradient(rgba(17, 28, 68, 0.8), rgba(17, 28, 68, 0.9)), url("https://images.unsplash.com/photo-1610030469983-98e550d615ef?auto=format&fit=crop&q=80")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      padding: '6rem 0',
      textAlign: 'center',
      color: '#fff',
      marginBottom: '4rem'
    },
    title: {
      fontSize: '3rem',
      margin: '0 0 1rem 0',
      fontFamily: 'var(--font-heading)'
    },
    subtitle: {
      fontSize: '1.2rem',
      maxWidth: '600px',
      margin: '0 auto',
      opacity: 0.9
    },
    contentBox: {
      background: '#fff',
      padding: '3rem',
      borderRadius: '16px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
      maxWidth: '800px',
      margin: '0 auto 4rem auto',
      lineHeight: '1.8',
      color: '#444',
      fontSize: '1.05rem'
    }
  };

  if (loading) return <div style={{ padding: '5rem 0', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ background: '#fafbfc', minHeight: '100vh' }}>
      
      {/* Hero Section */}
      <div style={s.hero}>
        <div className="container">
          <h1 style={s.title}>About {storeName}</h1>
          <p style={s.subtitle}>Preserving the heritage of traditional Indian weaving, one saree at a time.</p>
        </div>
      </div>

      {/* Dynamic Content from DB */}
      <div className="container">
        <div 
          style={s.contentBox}
          className="about-rich-text"
          dangerouslySetInnerHTML={{ __html: content }} 
        />
      </div>

    </div>
  );
};

export default About;
