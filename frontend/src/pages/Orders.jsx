import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { formatPrice } from '../utils/helpers';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState({ isOpen: false, orderId: null, action: null });
  const [actionReason, setActionReason] = useState('');

  const cancellationReasons = [
    "Ordered by mistake",
    "Found a better price elsewhere",
    "Delivery time is too long",
    "Changed my mind",
    "Forgot to apply coupon/discount",
    "Need to change shipping address",
    "Found a better alternative product",
    "Item is no longer needed",
    "Duplicate order created",
    "Other / Prefer not to say"
  ];

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/history');
      setOrders(res.data.data.orders);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const openActionModal = (id, action) => {
    setActionModal({ isOpen: true, orderId: id, action });
    setActionReason(cancellationReasons[0]);
  };

  const submitAction = async () => {
    const { orderId, action } = actionModal;
    try {
      await api.put(`/orders/${orderId}/${action}`, { reason: actionReason });
      toast.success(`Order ${action} successful`);
      fetchOrders();
      setActionModal({ isOpen: false, orderId: null, action: null });
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${action} order`);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="container" style={{ padding: '3rem 0', minHeight: '60vh' }}>
      <h1 style={{ marginBottom: '2rem' }}>My <span>Orders</span></h1>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', background: '#f9f9f9', borderRadius: '8px' }}>
          <h2>No orders yet</h2>
          <p style={{ margin: '1rem 0 2rem', color: '#666' }}>You haven't placed any orders with us yet.</p>
          <Link to="/products" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {orders.map(order => (
            <div key={order.id} style={{ border: '1px solid #eee', borderRadius: '8px', overflow: 'hidden' }}>
              
              <div className="responsive-flex-wrap" style={{ background: '#f9f9f9', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee' }}>
                <div>
                  <span style={{ color: '#666', fontSize: '0.9rem' }}>Order Placed</span>
                  <div style={{ fontWeight: '500' }}>{new Date(order.created_at).toLocaleDateString()}</div>
                </div>
                <div>
                  <span style={{ color: '#666', fontSize: '0.9rem' }}>Total</span>
                  <div style={{ fontWeight: '500' }}>{formatPrice(order.total_amount)}</div>
                </div>
                <div>
                  <span style={{ color: '#666', fontSize: '0.9rem' }}>Order #</span>
                  <div style={{ fontWeight: '500' }}>ORD{String(order.id).padStart(6, '0')}</div>
                </div>
                <div>
                  <span style={{ 
                    padding: '0.3rem 0.8rem', 
                    borderRadius: '20px', 
                    fontSize: '0.85rem', 
                    fontWeight: 'bold',
                    background: ['delivered', 'returned', 'exchanged'].includes(order.status) ? '#e6f4ea' : ['cancelled'].includes(order.status) ? '#fce8e6' : '#e8f0fe',
                    color: ['delivered', 'returned', 'exchanged'].includes(order.status) ? '#1e8e3e' : ['cancelled'].includes(order.status) ? '#d93025' : '#1a73e8'
                  }}>
                    {order.status.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>
              </div>

              <div style={{ padding: '1.5rem' }}>
                {order.items && order.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: '1.5rem', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #f0f0f0' }}>
                    <img src={item.image || '/assets/images/placeholder-saree.jpg'} alt={item.product_name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }} />
                    <div style={{ flex: 1 }}>
                      <Link to={`/product/${item.product_id}`} style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'inherit', textDecoration: 'none' }}>
                        {item.product_name}
                      </Link>
                      <p style={{ margin: '0.3rem 0 0', color: '#666' }}>Qty: {item.quantity} × {formatPrice(item.price)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions Footer */}
              <div style={{ background: '#fafbfc', padding: '1rem 1.5rem', borderTop: '1px solid #f0f0f0', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                {['pending', 'confirmed'].includes(order.status) && (
                  <button onClick={() => openActionModal(order.id, 'cancel')} className="btn btn-outline" style={{ color: '#d93025', borderColor: '#d93025', padding: '0.4rem 1rem', fontSize: '0.9rem' }}>
                    Cancel Order
                  </button>
                )}
                {order.status === 'delivered' && (
                  <>
                    <button onClick={() => openActionModal(order.id, 'return')} className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>
                      Return Items
                    </button>
                    <button onClick={() => openActionModal(order.id, 'exchange')} className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>
                      Exchange Items
                    </button>
                  </>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Action Modal */}
      {actionModal.isOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', padding: '2rem', borderRadius: '12px', width: '90%', maxWidth: '500px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
            <h3 style={{ margin: '0 0 1rem', color: '#333' }}>
              Confirm {actionModal.action.charAt(0).toUpperCase() + actionModal.action.slice(1)}
            </h3>
            <p style={{ margin: '0 0 1.5rem', color: '#666', fontSize: '0.95rem' }}>
              Please select a reason for this {actionModal.action}:
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', maxHeight: '300px', overflowY: 'auto', marginBottom: '1.5rem', paddingRight: '0.5rem' }}>
              {cancellationReasons.map((reason, idx) => (
                <label key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer', padding: '0.5rem', borderRadius: '6px', background: actionReason === reason ? '#f8f9fa' : 'transparent', border: actionReason === reason ? '1px solid #ddd' : '1px solid transparent', transition: 'all 0.2s' }}>
                  <input 
                    type="radio" 
                    name="actionReason" 
                    value={reason} 
                    checked={actionReason === reason}
                    onChange={(e) => setActionReason(e.target.value)}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                  />
                  <span style={{ fontSize: '0.95rem', color: '#444' }}>{reason}</span>
                </label>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button 
                onClick={() => setActionModal({ isOpen: false, orderId: null, action: null })} 
                className="btn btn-outline"
                style={{ padding: '0.6rem 1.2rem' }}
              >
                Go Back
              </button>
              <button 
                onClick={submitAction} 
                className="btn btn-primary"
                style={{ padding: '0.6rem 1.2rem', background: '#d93025', border: 'none' }}
              >
                Confirm {actionModal.action.charAt(0).toUpperCase() + actionModal.action.slice(1)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
