import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { Package, ShoppingBag, Users, LayoutDashboard, Settings, IndianRupee, TrendingUp, Search, Bell, Mail, UserPlus, MessageSquare, CheckCheck, X, LogOut, Tag, Image } from 'lucide-react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/helpers';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import AdminProducts from './AdminProducts';
import AdminCustomers from './AdminCustomers';
import AdminSettings from './AdminSettings';
import AdminMessages from './AdminMessages';
import AdminCoupons from './AdminCoupons';
import AdminBanners from './AdminBanners';
import toast from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

const DashboardOverview = () => {
  const [dashboardData, setDashboardData] = useState({
    stats: { totalOrders: 0, totalRevenue: 0, totalCustomers: 0, totalProducts: 0 },
    recentOrders: [],
    dailySales: [],
    ordersByStatus: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/users/dashboard');
      setDashboardData(res.data.data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Process data for charts
  const salesDates = dashboardData.dailySales.map(d => new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
  const salesRevenue = dashboardData.dailySales.map(d => parseFloat(d.revenue));
  const salesOrders = dashboardData.dailySales.map(d => parseInt(d.orders));

  const lineChartData = {
    labels: salesDates.length > 0 ? salesDates : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Revenue (₹)',
        data: salesRevenue.length > 0 ? salesRevenue : [0, 0, 0, 0, 0, 0, 0],
        borderColor: '#8b0000',
        backgroundColor: 'rgba(139, 0, 0, 0.08)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#8b0000',
      },
      {
        label: 'Orders',
        data: salesOrders.length > 0 ? salesOrders : [0, 0, 0, 0, 0, 0, 0],
        borderColor: '#ffd700',
        backgroundColor: 'rgba(255, 215, 0, 0.08)',
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#ffd700',
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { usePointStyle: true, padding: 15, font: { size: 12 } } },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 11 } } },
      x: { grid: { display: false }, ticks: { font: { size: 11 } } }
    }
  };

  const barChartData = {
    labels: ['Silk', 'Cotton', 'Bridal', 'Party'],
    datasets: [{
      label: 'Sales',
      data: [300, 150, 100, 200],
      backgroundColor: ['#8b0000', '#ffd700', '#4caf50', '#9c27b0'],
      borderRadius: 6,
      barThickness: 28,
    }]
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' }, ticks: { font: { size: 11 } } },
      x: { grid: { display: false }, ticks: { font: { size: 11 } } }
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ padding: '1.5rem 2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Dashboard Overview</h2>
        <div style={{ color: '#666', fontSize: '0.9rem' }}>Welcome back, Admin 👋</div>
      </div>
      
      {/* Stat Cards */}
      <div className="responsive-grid-admin" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Revenue', value: formatPrice(dashboardData.stats.totalRevenue), icon: IndianRupee, color: '#e8f5e9', iconColor: '#2e7d32' },
          { label: 'Total Orders', value: dashboardData.stats.totalOrders, icon: ShoppingBag, color: '#e3f2fd', iconColor: '#1565c0' },
          { label: 'Total Customers', value: dashboardData.stats.totalCustomers, icon: Users, color: '#f3e5f5', iconColor: '#6a1b9a' },
          { label: 'Active Products', value: dashboardData.stats.totalProducts, icon: Package, color: '#fff3e0', iconColor: '#e65100' }
        ].map((stat, i) => (
          <div key={i} style={{ background: '#fff', padding: '1.2rem', borderRadius: '12px', boxShadow: '0 1px 6px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.iconColor, flexShrink: 0 }}>
              <stat.icon size={20} />
            </div>
            <div>
              <p style={{ color: '#888', margin: 0, fontSize: '0.78rem', fontWeight: '500' }}>{stat.label}</p>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row - COMPACT */}
      <div className="responsive-grid-2" style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ background: '#fff', padding: '1.2rem', borderRadius: '12px', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}>
          <h4 style={{ margin: '0 0 0.8rem', fontSize: '0.95rem', fontWeight: '600' }}>Daily Revenue & Orders</h4>
          <div style={{ height: '200px' }}>
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </div>
        <div style={{ background: '#fff', padding: '1.2rem', borderRadius: '12px', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}>
          <h4 style={{ margin: '0 0 0.8rem', fontSize: '0.95rem', fontWeight: '600' }}>Orders by Status</h4>
          <div style={{ height: '200px' }}>
            <Bar data={barChartData} options={barChartOptions} />
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div style={{ background: '#fff', padding: '1.2rem', borderRadius: '12px', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '600' }}>Recent Orders</h4>
          <Link to="/admin/orders" style={{ color: '#8b0000', textDecoration: 'none', fontWeight: '500', fontSize: '0.85rem' }}>View All →</Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f0f0f0' }}>
                {['Order ID', 'Customer', 'Date', 'Total', 'Status'].map(h => (
                  <th key={h} style={{ padding: '0.7rem 0.5rem', color: '#888', fontSize: '0.78rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.3px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dashboardData.recentOrders.map(order => (
                <tr key={order.id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                  <td style={{ padding: '0.7rem 0.5rem', fontWeight: '500', fontSize: '0.88rem' }}>#ORD{String(order.id).padStart(6, '0')}</td>
                  <td style={{ padding: '0.7rem 0.5rem', fontSize: '0.88rem' }}>{order.customer_name}</td>
                  <td style={{ padding: '0.7rem 0.5rem', color: '#888', fontSize: '0.85rem' }}>{new Date(order.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '0.7rem 0.5rem', fontWeight: '600', fontSize: '0.88rem' }}>{formatPrice(order.total_amount)}</td>
                  <td style={{ padding: '0.7rem 0.5rem' }}>
                    <span style={{ 
                      padding: '0.3rem 0.7rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600',
                      background: order.status === 'delivered' ? '#e6f4ea' : order.status === 'pending' ? '#fff0e0' : '#e8f0fe',
                      color: order.status === 'delivered' ? '#1e8e3e' : order.status === 'pending' ? '#e65100' : '#1a73e8'
                    }}>
                      {order.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
              {dashboardData.recentOrders.length === 0 && (
                <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>No recent orders.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/all');
      setOrders(res.data.data.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    // Optimistic update
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success('Status updated successfully');
    } catch (err) {
      toast.error('Failed to update status');
      fetchOrders(); // Revert to backend state on error
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div style={{ padding: '2rem' }}>
      <h2 style={{ marginBottom: '1.5rem' }}>Manage Orders</h2>
      <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.03)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee', color: '#555' }}>
              <th style={{ padding: '1.2rem 1.5rem' }}>Order ID</th>
              <th style={{ padding: '1.2rem 1.5rem' }}>Customer</th>
              <th style={{ padding: '1.2rem 1.5rem' }}>Date</th>
              <th style={{ padding: '1.2rem 1.5rem' }}>Total</th>
              <th style={{ padding: '1.2rem 1.5rem' }}>Status</th>
              <th style={{ padding: '1.2rem 1.5rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} style={{ borderBottom: '1px solid #eee', transition: 'background 0.2s' }}>
                <td style={{ padding: '1rem 1.5rem', fontWeight: '500' }}>#ORD{String(order.id).padStart(6, '0')}</td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  {order.customer_name}<br/>
                  <small style={{ color: '#888' }}>{order.customer_email}</small>
                </td>
                <td style={{ padding: '1rem 1.5rem', color: '#666' }}>{new Date(order.created_at).toLocaleDateString()}</td>
                <td style={{ padding: '1rem 1.5rem', fontWeight: 'bold' }}>{formatPrice(order.total_amount)}</td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <select 
                    value={order.status} 
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    style={{ 
                      padding: '0.5rem', borderRadius: '6px', border: '1px solid #ddd',
                      background: '#f9f9f9', fontWeight: '500', cursor: 'pointer', outline: 'none'
                    }}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="return_requested">Return Requested</option>
                    <option value="returned">Returned</option>
                    <option value="exchange_requested">Exchange Requested</option>
                    <option value="exchanged">Exchanged</option>
                  </select>
                </td>
                <td style={{ padding: '1rem 1.5rem' }}>
                  <Link to={`/receipt/${order.id}`} target="_blank" style={{ color: '#1a73e8', textDecoration: 'none', fontWeight: '500', fontSize: '0.85rem' }}>
                    View Receipt
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const adminInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'A';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Notification state
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = React.useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.data.notifications);
        setUnreadCount(res.data.data.unreadCount);
      }
    } catch (err) { /* silent */ }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (err) {}
  };

  const handleNotifClick = async (notif) => {
    if (!notif.is_read) {
      try { await api.put(`/notifications/${notif.id}/read`); } catch (e) {}
      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: 1 } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
    if (notif.link) navigate(notif.link);
    setShowNotifs(false);
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'new_order': return <ShoppingBag size={16} color="#1a73e8" />;
      case 'new_user': return <UserPlus size={16} color="#1e8e3e" />;
      case 'new_message': return <MessageSquare size={16} color="#e65100" />;
      default: return <Bell size={16} color="#666" />;
    }
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  // Sidebar styles
  const sidebarStyle = {
    width: '250px', minWidth: '250px', background: '#111c44', color: '#fff',
    paddingTop: '1.5rem', display: 'flex', flexDirection: 'column',
    position: 'sticky', top: 0, height: '100vh', overflowY: 'auto'
  };

  const linkBase = {
    display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.8rem 1.2rem',
    textDecoration: 'none', fontWeight: '500', fontSize: '0.9rem',
    borderRadius: '8px', margin: '2px 0.8rem', transition: 'all 0.2s', cursor: 'pointer'
  };

  const isActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const sidebarLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Overview' },
    { to: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
    { to: '/admin/products', icon: Package, label: 'Products' },
    { to: '/admin/users', icon: Users, label: 'Customers' },
    { to: '/admin/messages', icon: Mail, label: 'Messages' },
    { to: '/admin/coupons', icon: Tag, label: 'Coupons' },
    { to: '/admin/banners', icon: Image, label: 'Banners' },
    { to: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="responsive-admin-wrapper" style={{ display: 'flex', minHeight: '100vh', background: '#f4f7fe' }}>
      
      {/* Sidebar */}
      <aside className="admin-sidebar-mobile" style={sidebarStyle}>
        <div style={{ padding: '0 1.5rem', marginBottom: '2rem' }}>
          <h2 style={{ color: '#fff', margin: 0, fontSize: '1.3rem', letterSpacing: '1px' }}>SVS <span style={{ color: '#8b0000' }}>Admin</span></h2>
          <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', marginTop: '1.2rem' }}></div>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
          {sidebarLinks.map(link => {
            const active = isActive(link.to);
            return (
              <Link 
                key={link.to}
                to={link.to} 
                style={{ 
                  ...linkBase,
                  color: active ? '#fff' : '#8a94a6',
                  background: active ? 'linear-gradient(135deg, #8b0000, #5c0000)' : 'transparent',
                  boxShadow: active ? '0 4px 12px rgba(139,0,0,0.3)' : 'none'
                }}
              >
                <link.icon size={18} /> {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div style={{ padding: '1.5rem', marginTop: 'auto' }}>
          <button 
            onClick={handleLogout}
            style={{ 
              display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.8rem 1.2rem',
              width: '100%', background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', fontWeight: '500', fontSize: '0.9rem'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,0,0,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        
        {/* Top Bar */}
        <header style={{ background: '#fff', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', position: 'sticky', top: 0, zIndex: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa' }} />
            <input type="text" placeholder="Search..." style={{ padding: '0.65rem 1rem 0.65rem 2.3rem', borderRadius: '20px', border: '1px solid #eee', background: '#f9f9f9', width: '260px', outline: 'none', fontSize: '0.88rem' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
            <div style={{ position: 'relative' }} ref={notifRef}>
              <div onClick={() => setShowNotifs(!showNotifs)} style={{ position: 'relative', cursor: 'pointer', padding: '6px' }}>
                <Bell size={20} color="#666" />
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: '0', right: '0', minWidth: '18px', height: '18px', background: '#ff4d4f', borderRadius: '50%', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: '#fff', fontWeight: '700' }}>{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
              </div>

              {/* Notification Dropdown */}
              {showNotifs && (
                <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '10px', width: '360px', background: '#fff', borderRadius: '12px', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', zIndex: 100, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.2rem', borderBottom: '1px solid #f0f0f0' }}>
                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '700' }}>Notifications</h4>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} style={{ background: 'none', border: 'none', color: '#8b0000', fontWeight: '600', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCheck size={14} /> Mark all read</button>
                    )}
                  </div>
                  <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: '#aaa' }}>
                        <Bell size={32} strokeWidth={1} />
                        <p style={{ margin: '0.5rem 0 0' }}>No notifications yet</p>
                      </div>
                    ) : (
                      notifications.slice(0, 15).map(notif => (
                        <div key={notif.id} onClick={() => handleNotifClick(notif)} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.8rem', padding: '0.9rem 1.2rem', cursor: 'pointer', background: notif.is_read ? 'transparent' : '#fef7f0', borderBottom: '1px solid #f5f5f5', transition: 'background 0.15s' }} onMouseEnter={e => e.currentTarget.style.background = '#f9f9fb'} onMouseLeave={e => e.currentTarget.style.background = notif.is_read ? 'transparent' : '#fef7f0'}>
                          <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: '#f0f4ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            {getNotifIcon(notif.type)}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: notif.is_read ? '500' : '700', fontSize: '0.88rem', color: '#333', marginBottom: '2px' }}>{notif.title}</div>
                            <div style={{ fontSize: '0.8rem', color: '#777', lineHeight: '1.4', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{notif.message}</div>
                            <div style={{ fontSize: '0.72rem', color: '#aaa', marginTop: '4px' }}>{timeAgo(notif.created_at)}</div>
                          </div>
                          {!notif.is_read && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#8b0000', flexShrink: 0, marginTop: '6px' }}></div>}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'linear-gradient(135deg, #8b0000, #5c0000)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>{adminInitial}</div>
              <span style={{ fontWeight: '500', fontSize: '0.9rem' }}>{user?.name || 'Admin'}</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <Routes>
            <Route path="/" element={<DashboardOverview />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="users" element={<AdminCustomers />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="banners" element={<AdminBanners />} />
            <Route path="settings" element={<AdminSettings />} />
          </Routes>
        </div>
      </main>

    </div>
  );
};

export default AdminDashboard;
