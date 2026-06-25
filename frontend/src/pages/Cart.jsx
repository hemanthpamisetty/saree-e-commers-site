import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';
import { Trash2 } from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const Cart = () => {
  const { cartItems, subtotal, updateQuantity, removeFromCart, loading } = useCart();
  const navigate = useNavigate();

  if (loading) return <LoadingSpinner fullScreen />;

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <img src="/assets/images/empty-cart.svg" alt="Empty Cart" style={{ maxWidth: '300px', marginBottom: '2rem' }} onError={(e) => e.target.style.display='none'} />
        <h2>Your Cart is Empty</h2>
        <p style={{ margin: '1rem 0 2rem', color: '#666' }}>Looks like you haven't added anything to your cart yet.</p>
        <Link to="/products" className="btn btn-primary">Start Shopping</Link>
      </div>
    );
  }

  const shipping = subtotal > 2000 ? 0 : 150;
  const total = subtotal + shipping;

  return (
    <div className="container" style={{ padding: '3rem 0' }}>
      <h1>Shopping <span>Cart</span></h1>
      
      <div className="responsive-grid-2" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '3rem', marginTop: '2rem' }}>
        <div className="cart-items">
          {cartItems.map(item => (
            <div key={item.id} className="responsive-flex-wrap" style={{ display: 'flex', gap: '1.5rem', padding: '1.5rem', border: '1px solid #eee', borderRadius: '8px', marginBottom: '1rem', alignItems: 'center' }}>
              <img src={item.image || '/assets/images/placeholder-saree.jpg'} alt={item.product_name} style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '4px' }} />
              
              <div style={{ flex: 1 }}>
                <Link to={`/product/${item.product_id}`} style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'inherit', textDecoration: 'none' }}>
                  {item.product_name}
                </Link>
                <div style={{ color: 'var(--primary-color)', fontWeight: 'bold', marginTop: '0.5rem' }}>
                  {formatPrice(item.price)}
                </div>
              </div>

              <div className="qty-selector" style={{ display: 'flex', border: '1px solid #ddd', borderRadius: '4px' }}>
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer' }}>-</button>
                <input type="text" value={item.quantity} readOnly style={{ width: '40px', textAlign: 'center', border: 'none', borderLeft: '1px solid #ddd', borderRight: '1px solid #ddd' }} />
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer' }}>+</button>
              </div>

              <div style={{ fontWeight: 'bold', width: '100px', textAlign: 'right' }}>
                {formatPrice(item.price * item.quantity)}
              </div>

              <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', color: '#ff4d4f', cursor: 'pointer', padding: '0.5rem' }}>
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary" style={{ background: '#f9f9f9', padding: '2rem', borderRadius: '8px', height: 'fit-content' }}>
          <h2 style={{ marginBottom: '1.5rem', borderBottom: '2px solid #eee', paddingBottom: '1rem' }}>Order Summary</h2>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span>Subtotal ({cartItems.length} items)</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <span>Shipping</span>
            <span>{shipping === 0 ? <span style={{color:'green'}}>Free</span> : formatPrice(shipping)}</span>
          </div>
          
          {shipping > 0 && (
            <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '1.5rem', fontStyle: 'italic' }}>
              Add {formatPrice(2000 - subtotal)} more for free shipping!
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', fontSize: '1.25rem', fontWeight: 'bold', borderTop: '2px solid #eee', paddingTop: '1rem' }}>
            <span>Total</span>
            <span style={{ color: 'var(--primary-color)' }}>{formatPrice(total)}</span>
          </div>

          <button onClick={() => navigate('/checkout')} className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
