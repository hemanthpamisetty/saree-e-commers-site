import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';
import api from '../api/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const Checkout = () => {
  const { cartItems, subtotal, clearCart, loading: cartLoading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user?.name || '',
    phone: user?.phone || '',
    address_line1: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    payment_method: 'cod',
    notes: ''
  });

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  if (cartLoading) return <LoadingSpinner fullScreen />;
  if (cartItems.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const shipping = subtotal > 2000 ? 0 : 150;
  const gst = Math.round(subtotal * 0.05); // 5% GST
  const baseTotal = subtotal + shipping + gst;
  const total = appliedCoupon ? baseTotal - appliedCoupon.discount_amount : baseTotal;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const res = await api.post('/coupons/validate', { code: couponInput, cartTotal: baseTotal });
      if (res.data.success) {
        setAppliedCoupon(res.data.data);
        toast.success(`Coupon applied! You saved ${formatPrice(res.data.data.discount_amount)}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Create Address
      const addressRes = await api.post('/auth/address', {
        full_name: formData.full_name,
        phone: formData.phone,
        address_line1: formData.address_line1,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        is_default: 1
      });
      const addressId = addressRes.data.data.id;

      // 2. Place Order
      const orderRes = await api.post('/orders/create', {
        address_id: addressId,
        payment_method: formData.payment_method,
        notes: formData.notes,
        coupon_code: appliedCoupon?.coupon_code || null,
        discount_amount: appliedCoupon?.discount_amount || 0
      });

      toast.success('Order placed successfully! 🎉');
      clearCart();
      const newOrderId = orderRes.data.data?.orderId;
      if (newOrderId) {
        navigate(`/receipt/${newOrderId}`);
      } else {
        navigate('/orders');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 0' }}>
      <h1>Secure <span>Checkout</span></h1>

      <div className="responsive-grid-2" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '3rem', marginTop: '2rem' }}>
        {/* Checkout Form */}
        <div className="checkout-form">
          <form onSubmit={handlePlaceOrder}>
            <div style={{ background: '#f9f9f9', padding: '2rem', borderRadius: '8px', marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #ddd', paddingBottom: '0.5rem' }}>Shipping Address</h2>
              <div className="responsive-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>Full Name *</label>
                  <input type="text" name="full_name" required value={formData.full_name} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>Phone Number *</label>
                  <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>Street Address *</label>
                  <input type="text" name="address_line1" required value={formData.address_line1} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>City *</label>
                  <input type="text" name="city" required value={formData.city} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>State *</label>
                  <input type="text" name="state" required value={formData.state} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>Pincode *</label>
                  <input type="text" name="pincode" required value={formData.pincode} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '4px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem' }}>Country</label>
                  <input type="text" name="country" readOnly value={formData.country} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '4px', background: '#eee' }} />
                </div>
              </div>
            </div>

            <div style={{ background: '#f9f9f9', padding: '2rem', borderRadius: '8px' }}>
              <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #ddd', paddingBottom: '0.5rem' }}>Payment Method</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                
                {/* Google Pay */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', background: formData.payment_method === 'gpay' ? '#eef5ff' : '#fff', transition: 'all 0.2s' }}>
                  <input type="radio" name="payment_method" value="gpay" checked={formData.payment_method === 'gpay'} onChange={handleChange} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />
                  <img src="https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" alt="Google Pay" style={{ height: '24px' }} />
                  <strong style={{ marginLeft: 'auto' }}>Google Pay</strong>
                </label>

                {/* PhonePe */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', background: formData.payment_method === 'phonepe' ? '#eef5ff' : '#fff', transition: 'all 0.2s' }}>
                  <input type="radio" name="payment_method" value="phonepe" checked={formData.payment_method === 'phonepe'} onChange={handleChange} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />
                  <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/PhonePe_Logo.svg/512px-PhonePe_Logo.svg.png" alt="PhonePe" style={{ height: '24px' }} />
                  <strong style={{ marginLeft: 'auto' }}>PhonePe</strong>
                </label>

                {/* Paytm */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', background: formData.payment_method === 'paytm' ? '#eef5ff' : '#fff', transition: 'all 0.2s' }}>
                  <input type="radio" name="payment_method" value="paytm" checked={formData.payment_method === 'paytm'} onChange={handleChange} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />
                  <img src="https://upload.wikimedia.org/wikipedia/commons/2/24/Paytm_Logo_%28standalone%29.svg" alt="Paytm" style={{ height: '20px' }} />
                  <strong style={{ marginLeft: 'auto' }}>Paytm</strong>
                </label>

                {/* COD */}
                <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', background: formData.payment_method === 'cod' ? '#eef5ff' : '#fff', transition: 'all 0.2s' }}>
                  <input type="radio" name="payment_method" value="cod" checked={formData.payment_method === 'cod'} onChange={handleChange} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />
                  <span style={{ fontSize: '1.5rem' }}>💵</span>
                  <strong style={{ marginLeft: 'auto' }}>Cash on Delivery</strong>
                </label>

              </div>

              <div style={{ marginTop: '2rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Order Notes (Optional)</label>
                <textarea name="notes" rows="3" value={formData.notes} onChange={handleChange} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '4px' }} placeholder="Any special instructions..."></textarea>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', padding: '1.2rem', fontSize: '1.2rem', marginTop: '2rem' }}>
              {loading ? 'Processing...' : `Place Order • ${formatPrice(total)}`}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="checkout-summary" style={{ background: '#fff', padding: '2rem', borderRadius: '8px', border: '1px solid #eee', height: 'fit-content' }}>
          <h2 style={{ marginBottom: '1.5rem', borderBottom: '2px solid #eee', paddingBottom: '1rem' }}>Order Summary</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem', maxHeight: '300px', overflowY: 'auto' }}>
            {cartItems.map(item => (
              <div key={item.id} className="responsive-flex-wrap" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <img src={item.image || '/assets/images/placeholder-saree.jpg'} alt={item.product_name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: '500', fontSize: '0.95rem' }}>{item.product_name}</p>
                  <p style={{ margin: 0, color: '#666', fontSize: '0.85rem' }}>Qty: {item.quantity}</p>
                </div>
                <div style={{ fontWeight: 'bold' }}>{formatPrice(item.price * item.quantity)}</div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #eee', paddingTop: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Have a coupon code?</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="text" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} placeholder="Enter code" style={{ flex: 1, padding: '0.6rem 1rem', border: '1px solid #ddd', borderRadius: '4px' }} disabled={appliedCoupon} />
              <button type="button" onClick={handleApplyCoupon} disabled={couponLoading || appliedCoupon || !couponInput} className="btn btn-primary" style={{ padding: '0.6rem 1.5rem' }}>
                {couponLoading ? '...' : appliedCoupon ? 'Applied' : 'Apply'}
              </button>
            </div>
            {appliedCoupon && (
              <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#e6f4ea', padding: '0.5rem 1rem', borderRadius: '4px' }}>
                <span style={{ color: '#1e8e3e', fontWeight: '500' }}>{appliedCoupon.coupon_code} applied</span>
                <button type="button" onClick={() => { setAppliedCoupon(null); setCouponInput(''); }} style={{ background: 'none', border: 'none', color: '#1a73e8', cursor: 'pointer', fontSize: '0.85rem' }}>Remove</button>
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
              <span>Shipping</span>
              <span>{shipping === 0 ? <span style={{color:'green'}}>Free</span> : formatPrice(shipping)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <span>GST (5%)</span>
              <span>{formatPrice(gst)}</span>
            </div>
            {appliedCoupon && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', color: '#1e8e3e', fontWeight: 'bold' }}>
                <span>Discount ({appliedCoupon.coupon_code})</span>
                <span>-{formatPrice(appliedCoupon.discount_amount)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 'bold', borderTop: '2px solid #eee', paddingTop: '1rem' }}>
              <span>Total</span>
              <span style={{ color: 'var(--primary-color)' }}>{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
