import React, { useState, useEffect } from 'react';
import { Mail, MailOpen, Trash2, Clock, ChevronDown, ChevronUp, Search } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const AdminMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, unread, read

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await api.get('/messages');
      setMessages(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load messages');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/messages/${id}/read`);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: 1 } : m));
    } catch (err) {
      toast.error('Failed to mark as read');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    try {
      await api.delete(`/messages/${id}`);
      setMessages(prev => prev.filter(m => m.id !== id));
      toast.success('Message deleted');
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      toast.error('Failed to delete message');
    }
  };

  const toggleExpand = (msg) => {
    if (expandedId === msg.id) {
      setExpandedId(null);
    } else {
      setExpandedId(msg.id);
      if (!msg.is_read) handleMarkAsRead(msg.id);
    }
  };

  const filteredMessages = messages.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'unread' && !m.is_read) || (filter === 'read' && m.is_read);
    return matchesSearch && matchesFilter;
  });

  const unreadCount = messages.filter(m => !m.is_read).length;

  const s = {
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', padding: '2rem 2rem 0' },
    title: { margin: 0, fontSize: '1.5rem', fontWeight: '700', color: '#1a1a2e' },
    badge: { background: '#ff4d4f', color: '#fff', borderRadius: '20px', padding: '0.2rem 0.7rem', fontSize: '0.8rem', fontWeight: '700', marginLeft: '0.5rem' },
    controls: { display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap', padding: '0 2rem', marginBottom: '1.5rem' },
    searchBox: { position: 'relative', flex: 1, minWidth: '200px' },
    searchInput: { width: '100%', padding: '0.7rem 1rem 0.7rem 2.5rem', borderRadius: '10px', border: '1px solid #e0e0e0', fontSize: '0.9rem', outline: 'none', background: '#f9f9fb' },
    filterBtn: (active) => ({
      padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #e0e0e0', fontSize: '0.85rem', fontWeight: '500',
      cursor: 'pointer', transition: 'all 0.2s',
      background: active ? '#8b0000' : '#fff', color: active ? '#fff' : '#666'
    }),
    list: { padding: '0 2rem 2rem' },
    row: (isUnread, isExpanded) => ({
      background: isUnread ? '#fff8f0' : '#fff',
      border: isExpanded ? '1px solid #8b0000' : '1px solid #eee',
      borderRadius: '10px', marginBottom: '0.6rem', overflow: 'hidden',
      transition: 'all 0.2s', boxShadow: isExpanded ? '0 4px 15px rgba(139,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.03)'
    }),
    rowHeader: { display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.2rem', cursor: 'pointer' },
    dot: { width: '10px', height: '10px', borderRadius: '50%', background: '#8b0000', flexShrink: 0 },
    sender: { flex: 1, minWidth: 0 },
    senderName: { fontWeight: '600', fontSize: '0.95rem', color: '#333', display: 'flex', alignItems: 'center', gap: '0.5rem' },
    senderEmail: { fontSize: '0.8rem', color: '#888' },
    subject: { flex: 2, fontWeight: '500', fontSize: '0.9rem', color: '#444', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 },
    time: { fontSize: '0.8rem', color: '#aaa', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.3rem' },
    body: { padding: '0 1.2rem 1.2rem 3.5rem', borderTop: '1px solid #f0f0f0' },
    bodyText: { background: '#f9f9fb', padding: '1.2rem', borderRadius: '8px', color: '#444', lineHeight: '1.7', fontSize: '0.95rem', marginTop: '0.8rem' },
    actions: { display: 'flex', gap: '0.5rem', marginTop: '1rem' },
    actionBtn: (color) => ({
      display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem',
      borderRadius: '6px', border: 'none', fontSize: '0.85rem', fontWeight: '500',
      cursor: 'pointer', background: color === 'red' ? '#fef2f2' : '#f0f4ff',
      color: color === 'red' ? '#dc2626' : '#1a73e8', transition: 'opacity 0.2s'
    }),
    empty: { textAlign: 'center', padding: '4rem 2rem', color: '#aaa' }
  };

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading messages...</div>;

  return (
    <div>
      <div style={s.header}>
        <h2 style={s.title}>
          Inbox
          {unreadCount > 0 && <span style={s.badge}>{unreadCount} new</span>}
        </h2>
      </div>

      <div style={s.controls}>
        <div style={s.searchBox}>
          <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#aaa' }} />
          <input
            style={s.searchInput}
            type="text"
            placeholder="Search messages..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <button style={s.filterBtn(filter === 'all')} onClick={() => setFilter('all')}>All ({messages.length})</button>
        <button style={s.filterBtn(filter === 'unread')} onClick={() => setFilter('unread')}>Unread ({unreadCount})</button>
        <button style={s.filterBtn(filter === 'read')} onClick={() => setFilter('read')}>Read ({messages.length - unreadCount})</button>
      </div>

      <div style={s.list}>
        {filteredMessages.length === 0 ? (
          <div style={s.empty}>
            <Mail size={48} strokeWidth={1} />
            <h3 style={{ margin: '1rem 0 0.5rem' }}>No messages found</h3>
            <p>Customer messages from the Contact page will appear here.</p>
          </div>
        ) : (
          filteredMessages.map(msg => {
            const isExpanded = expandedId === msg.id;
            return (
              <div key={msg.id} style={s.row(!msg.is_read, isExpanded)}>
                <div style={s.rowHeader} onClick={() => toggleExpand(msg)}>
                  {!msg.is_read ? <div style={s.dot}></div> : <MailOpen size={16} color="#ccc" />}
                  <div style={s.sender}>
                    <div style={s.senderName}>{msg.name}</div>
                    <div style={s.senderEmail}>{msg.email}</div>
                  </div>
                  <div style={s.subject}>{msg.subject}</div>
                  <div style={s.time}>
                    <Clock size={13} />
                    {new Date(msg.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                  {isExpanded ? <ChevronUp size={18} color="#888" /> : <ChevronDown size={18} color="#888" />}
                </div>

                {isExpanded && (
                  <div style={s.body}>
                    <div style={{ fontSize: '0.85rem', color: '#888' }}>
                      <strong>From:</strong> {msg.name} &lt;{msg.email}&gt; &nbsp;|&nbsp;
                      <strong>Subject:</strong> {msg.subject}
                    </div>
                    <div style={s.bodyText}>{msg.message}</div>
                    <div style={s.actions}>
                      <a href={`mailto:${msg.email}?subject=Re: ${msg.subject}`} style={{ ...s.actionBtn('blue'), textDecoration: 'none' }}>
                        <Mail size={14} /> Reply via Email
                      </a>
                      <button style={s.actionBtn('red')} onClick={(e) => { e.stopPropagation(); handleDelete(msg.id); }}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AdminMessages;
