import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const user = await login(email, password);
      toast.success('Welcome back! 🎉');
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (error) {
      toast.error(error.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split-container">
      {/* Left Side: Image / Branding */}
      <div className="login-image-side">
        <img 
          src="/assets/images/categories/bridal.jpg" 
          alt="Premium Silk Saree"
          className="login-bg-img"
          onError={(e) => e.target.src = '/assets/images/placeholder-saree.jpg'}
        />
        <div className="login-image-overlay">
          <h1>Sri Venkateshwara</h1>
          <p>Discover authentic, handwoven pure silk sarees crafted with tradition and elegance for your special moments.</p>
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="login-form-side">
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)', textDecoration: 'none' }}>Sri Venkateshwara <span style={{ color: '#333' }}>Sarees</span></Link>
            <h2 style={{ marginTop: '1.5rem', color: '#333', fontSize: '2rem' }}>Welcome Back</h2>
            <p style={{ color: '#666', marginTop: '0.5rem' }}>Please enter your details to sign in.</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="form-group">
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#444' }}>Email Address</label>
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                style={{ width: '100%', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem', transition: 'border-color 0.3s' }}
                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                onBlur={(e) => e.target.style.borderColor = '#ddd'}
              />
            </div>
            
            <div className="form-group">
              <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontWeight: '500', color: '#444' }}>
                Password
                <Link to="#" style={{ color: 'var(--primary-color)', fontSize: '0.9rem', textDecoration: 'none' }}>Forgot password?</Link>
              </label>
              <input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{ width: '100%', padding: '1rem', border: '1px solid #ddd', borderRadius: '8px', fontSize: '1rem', transition: 'border-color 0.3s' }}
                onFocus={(e) => e.target.style.borderColor = 'var(--primary-color)'}
                onBlur={(e) => e.target.style.borderColor = '#ddd'}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading}
              style={{ padding: '1rem', fontSize: '1.1rem', borderRadius: '8px', marginTop: '1rem', boxShadow: '0 4px 15px rgba(139, 0, 0, 0.2)' }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '2rem', color: '#666' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--primary-color)', fontWeight: 'bold', textDecoration: 'none' }}>Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
