import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const Footer = () => {
  const [settings, setSettings] = useState({
    storeAddress: '30-321, Balaji Nagar, Dharmavaram, Andhera Pradesh - 515671',
    supportPhone: '+91 98855 01429',
    supportEmail: 'srivenkateshwarasarees11@gmail.com'
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        if (res.data.success && res.data.data) {
          setSettings(prev => ({ ...prev, ...res.data.data }));
        }
      } catch (err) {
        console.error('Failed to load footer settings', err);
      }
    };
    fetchSettings();
  }, []);

  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-col">
          <h3>Sri Venkateshwara Sarees</h3>
          <p>Authentic, handcrafted sarees directly from the weavers of Dharmavaram. Bringing tradition to your wardrobe since 1995.</p>
        </div>
        
        <div className="footer-col">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/products">Shop All</Link></li>
            <li><Link to="/products?category=silk">Silk Sarees</Link></li>
            <li><Link to="/products?category=cotton">Cotton Sarees</Link></li>
            <li><Link to="/about">Our Story</Link></li>
          </ul>
        </div>
        
        <div className="footer-col">
          <h3>Customer Service</h3>
          <ul>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to="/shipping">Shipping Policy</Link></li>
            <li><Link to="/returns">Returns & Exchanges</Link></li>
          </ul>
        </div>
        
        <div className="footer-col">
          <h3>Contact Info</h3>
          <ul className="contact-info">
            <li>📍 {settings.storeAddress}</li>
            <li>📞 {settings.supportPhone}</li>
            <li>✉️ {settings.supportEmail}</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>&copy; {new Date().getFullYear()} Sri Venkateshwara Sarees. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
