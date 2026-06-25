import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatPrice } from '../utils/helpers';
import { CheckCircle } from 'lucide-react';

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}/invoice`);
        if (res.data.success) {
          setOrder(res.data.data.order);
        }
      } catch (err) {
        console.error('Failed to fetch order', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen />;
  if (!order) return <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}><h2>Order not found</h2></div>;

  const receiptUrl = `${window.location.origin}/receipt/${id}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(receiptUrl)}`;

  return (
    <div className="container" style={{ padding: '4rem 0', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ background: '#fff', borderRadius: '12px', padding: '3rem', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        
        {/* Success Header */}
        <div style={{ marginBottom: '2rem' }}>
          <CheckCircle size={64} color="#1e8e3e" style={{ marginBottom: '1rem' }} />
          <h1 style={{ margin: '0 0 0.5rem', color: '#1e8e3e' }}>Order Successful!</h1>
          <p style={{ color: '#666', fontSize: '1.1rem', margin: 0 }}>Thank you for shopping with Sri Venkateshwara Sarees.</p>
        </div>

        {/* Receipt Details */}
        <div style={{ borderTop: '2px dashed #eee', borderBottom: '2px dashed #eee', padding: '2rem 0', margin: '2rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
          
          <div style={{ textAlign: 'left', flex: 1, minWidth: '200px' }}>
            <p style={{ margin: '0 0 0.5rem', color: '#888', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Order ID</p>
            <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#333' }}>#{order.id}</h3>
            
            <p style={{ margin: '1.5rem 0 0.5rem', color: '#888', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Amount Paid</p>
            <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--primary)' }}>{formatPrice(order.total_amount)}</h3>
            
            <p style={{ margin: '1.5rem 0 0.5rem', color: '#888', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Payment Method</p>
            <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#333' }}>{order.payment_method.toUpperCase()}</h3>
          </div>

          {/* QR Code */}
          <div style={{ background: '#f9f9f9', padding: '1.5rem', borderRadius: '12px', border: '1px solid #eee' }}>
            <p style={{ margin: '0 0 1rem', color: '#555', fontWeight: '500' }}>Digital Receipt QR</p>
            <img src={qrCodeUrl} alt="Order QR Code" style={{ width: '150px', height: '150px' }} />
            <p style={{ margin: '1rem 0 0', fontSize: '0.8rem', color: '#888' }}>Scan to view details</p>
          </div>

        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <Link to="/orders" className="btn btn-outline" style={{ padding: '0.8rem 2rem' }}>View All Orders</Link>
          <Link to="/" className="btn btn-primary" style={{ padding: '0.8rem 2rem' }}>Continue Shopping</Link>
        </div>

      </div>
    </div>
  );
};

export default OrderSuccess;
