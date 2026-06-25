import React, { useState, useEffect } from 'react';
import { Search, ShieldAlert, ShieldCheck, Trash2, Mail, Phone, Calendar, ShoppingBag, TrendingUp } from 'lucide-react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const fetchCustomers = async () => {
    try {
      const res = await api.get(`/users?role=customer${search ? `&search=${search}` : ''}`);
      setCustomers(res.data.data.users || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const toggleBlockStatus = async (id, isBlocked) => {
    if (!window.confirm(`Are you sure you want to ${isBlocked ? 'unblock' : 'block'} this user?`)) return;
    try {
      const res = await api.put(`/users/${id}/block`);
      toast.success(res.data.message);
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer? This action cannot be undone.')) return;
    try {
      const res = await api.delete(`/users/${id}`);
      toast.success(res.data.message);
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const s = {
    page: { padding: '2rem' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' },
    searchContainer: { position: 'relative', width: '300px' },
    searchInput: { width: '100%', padding: '0.7rem 1rem 0.7rem 2.5rem', borderRadius: '8px', border: '1px solid #ddd', outline: 'none', fontSize: '0.9rem' },
    searchIcon: { position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#888' },
    tableContainer: { background: '#fff', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', overflow: 'hidden' },
    table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
    th: { padding: '1rem 1.2rem', color: '#666', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid #eef', background: '#fafbfc' },
    td: { padding: '1rem 1.2rem', borderBottom: '1px solid #f2f2f2', fontSize: '0.9rem' },
    btn: { display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.8rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', border: 'none', transition: 'all 0.2s' },
    btnBlock: { background: '#fff0e0', color: '#e65100' },
    btnUnblock: { background: '#e6f4ea', color: '#1e8e3e' },
    btnDelete: { background: '#fce8e8', color: '#d32f2f' },
    badge: (bg, color) => ({ padding: '0.3rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', background: bg, color: color }),
    iconText: { display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666', fontSize: '0.85rem', marginTop: '0.3rem' }
  };

  if (loading && customers.length === 0) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading customers...</div>;
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Customers</h2>
          <p style={{ margin: '0.3rem 0 0', color: '#888', fontSize: '0.9rem' }}>Manage your registered store customers</p>
        </div>
        <div style={s.searchContainer}>
          <Search size={18} style={s.searchIcon} />
          <input 
            type="text" 
            placeholder="Search by name, email or phone..." 
            style={s.searchInput}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div style={s.tableContainer}>
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr>
                <th style={s.th}>Customer Details</th>
                <th style={s.th}>Orders & Revenue</th>
                <th style={s.th}>Status</th>
                <th style={s.th}>Joined</th>
                <th style={s.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(user => (
                <tr key={user.id} style={{ transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fafbfc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={s.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #f0f0f0, #e0e0e0)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#555', fontSize: '1.1rem' }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{user.name}</div>
                        <div style={s.iconText}><Mail size={14} /> {user.email}</div>
                        {user.phone && <div style={s.iconText}><Phone size={14} /> {user.phone}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '500' }}>
                        <ShoppingBag size={14} color="#1565c0" /> {user.total_orders || 0} Orders
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: '600', color: '#2e7d32' }}>
                        <TrendingUp size={14} /> {formatPrice(user.total_spent || 0)}
                      </span>
                    </div>
                  </td>
                  <td style={s.td}>
                    <span style={s.badge(user.is_blocked ? '#fce8e8' : '#e6f4ea', user.is_blocked ? '#d32f2f' : '#1e8e3e')}>
                      {user.is_blocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td style={s.td}>
                    <div style={s.iconText}>
                      <Calendar size={14} />
                      {new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '0.6rem' }}>
                      <button 
                        onClick={() => toggleBlockStatus(user.id, user.is_blocked)} 
                        style={{ ...s.btn, ...(user.is_blocked ? s.btnUnblock : s.btnBlock) }}
                      >
                        {user.is_blocked ? <><ShieldCheck size={14} /> Unblock</> : <><ShieldAlert size={14} /> Block</>}
                      </button>
                      <button onClick={() => handleDelete(user.id)} style={{ ...s.btn, ...s.btnDelete }} title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: '#888' }}>No customers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminCustomers;
