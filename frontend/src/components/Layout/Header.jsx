import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { ShoppingBag, User, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import toast from 'react-hot-toast';

const Header = () => {
  const { user, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const dropdownRef = React.useRef(null);

  // Get user initial for avatar
  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  // Close mobile menu on route change
  React.useEffect(() => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Prevent body scroll when mobile menu is open
  React.useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMenuOpen]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <header className="header">
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 'var(--header-height)' }}>
        <Link to="/" className="logo" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <img src="/logo.png" alt="Sri Venkateshwara Logo" style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '50%', border: '2px solid var(--secondary)' }} />
          <div className="logo-text">
            Sri Venkateshwara <span>Sarees</span>
          </div>
        </Link>
        
        {/* Mobile Menu Overlay */}
        <div 
          className={`mobile-menu-overlay ${isMenuOpen ? 'active' : ''}`} 
          onClick={() => setIsMenuOpen(false)}
        />
        
        <nav className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <div className="nav-links">
            <Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
            <Link to="/products" onClick={() => setIsMenuOpen(false)}>Shop</Link>
            <Link to="/about" onClick={() => setIsMenuOpen(false)}>About Us</Link>
            <Link to="/contact" onClick={() => setIsMenuOpen(false)}>Contact</Link>
          </div>
        </nav>
        
        <div className="nav-actions">
          {isAdmin && (
            <Link to="/admin" className="nav-action-btn tooltip" title="Admin Dashboard">
              <LayoutDashboard size={22} />
            </Link>
          )}

          {!user ? (
            <Link to="/login" className="btn btn-primary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
              Sign In
            </Link>
          ) : (
            <div className="dropdown" style={{ position: 'relative' }} ref={dropdownRef}>
              <div 
                className="nav-action-btn"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                style={{ 
                  width: '36px', height: '36px', borderRadius: '50%', 
                  background: 'var(--primary)', color: '#fff', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer',
                  border: '2px solid #fff', boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                }}
              >
                {userInitial}
              </div>
              
              {/* Dropdown Menu */}
              <div style={{ 
                position: 'absolute', top: '100%', right: '0', marginTop: '10px', 
                background: '#fff', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', 
                width: '160px', display: 'flex', flexDirection: 'column', overflow: 'hidden', zIndex: 100,
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                opacity: isProfileOpen ? 1 : 0,
                visibility: isProfileOpen ? 'visible' : 'hidden',
                transform: isProfileOpen ? 'translateY(0)' : 'translateY(-10px)',
                pointerEvents: isProfileOpen ? 'auto' : 'none'
              }}>
                <div style={{ padding: '0.8rem 1rem', borderBottom: '1px solid #eee', background: '#fafbfc' }}>
                  <div style={{ fontWeight: '600', fontSize: '0.9rem', color: '#333', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#888' }}>Customer</div>
                </div>
                <Link to="/profile" onClick={() => setIsProfileOpen(false)} style={{ padding: '0.8rem 1rem', color: '#555', textDecoration: 'none', fontSize: '0.9rem', borderBottom: '1px solid #f5f5f5', display: 'block', transition: 'background 0.2s' }} onMouseEnter={e => e.target.style.background = '#f9f9f9'} onMouseLeave={e => e.target.style.background = 'transparent'}>My Profile</Link>
                <Link to="/orders" onClick={() => setIsProfileOpen(false)} style={{ padding: '0.8rem 1rem', color: '#555', textDecoration: 'none', fontSize: '0.9rem', borderBottom: '1px solid #f5f5f5', display: 'block', transition: 'background 0.2s' }} onMouseEnter={e => e.target.style.background = '#f9f9f9'} onMouseLeave={e => e.target.style.background = 'transparent'}>My Orders</Link>
                <button onClick={handleLogout} style={{ padding: '0.8rem 1rem', color: '#dc2626', background: 'none', border: 'none', textAlign: 'left', fontSize: '0.9rem', cursor: 'pointer', display: 'block', width: '100%', transition: 'background 0.2s' }} onMouseEnter={e => e.target.style.background = '#fef2f2'} onMouseLeave={e => e.target.style.background = 'transparent'}>Logout</button>
              </div>
            </div>
          )}

          <Link to="/cart" className="nav-action-btn cart-icon">
            <ShoppingBag size={22} />
            {cartCount > 0 && <span className="badge">{cartCount}</span>}
          </Link>
          
          <button className="menu-toggle nav-action-btn" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Toggle menu">
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
