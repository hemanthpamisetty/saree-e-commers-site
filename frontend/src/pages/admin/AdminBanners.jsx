import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit3, X, Upload } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const AdminBanners = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const fileInputRef = useRef(null);

  const emptyForm = { title: '', subtitle: '', link: '', position: 0, is_active: true };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const res = await api.get('/banners/all');
      setBanners(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const openAddModal = () => {
    setEditingBanner(null);
    setForm(emptyForm);
    setImageFile(null);
    setShowModal(true);
  };

  const openEditModal = (banner) => {
    setEditingBanner(banner);
    setForm({
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      link: banner.link || '',
      position: banner.position || 0,
      is_active: banner.is_active === 1
    });
    setImageFile(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setForm(emptyForm);
    setImageFile(null);
    setEditingBanner(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingBanner && !imageFile) {
      toast.error('Image is required for new banners');
      return;
    }

    const formData = new FormData();
    formData.append('title', form.title);
    formData.append('subtitle', form.subtitle);
    formData.append('link', form.link);
    formData.append('position', form.position);
    formData.append('is_active', form.is_active ? '1' : '0');
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      let res;
      if (editingBanner) {
        res = await api.put(`/banners/${editingBanner.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success(res.data.message || 'Banner updated');
      } else {
        res = await api.post('/banners', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success(res.data.message || 'Banner created');
      }
      closeModal();
      fetchBanners();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;
    try {
      await api.delete(`/banners/${id}`);
      toast.success('Banner deleted');
      fetchBanners();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const toggleStatus = async (banner) => {
    try {
      await api.put(`/banners/${banner.id}`, { is_active: !banner.is_active });
      toast.success('Banner status updated');
      fetchBanners();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  return (
    <div className="admin-section">
      <div className="admin-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2>Manage Banners</h2>
          <p className="text-muted">Add and organize carousel images for the home page</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Add Banner
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>Loading banners...</div>
      ) : banners.length === 0 ? (
        <div className="empty-state">
          <p>No banners found. Add a banner to display on the home page carousel.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--background)', borderBottom: '2px solid var(--border)' }}>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Image</th>
                <th style={{ padding: '1rem', textAlign: 'left' }}>Details</th>
                <th style={{ padding: '1rem', textAlign: 'center' }}>Position</th>
                <th style={{ padding: '1rem', textAlign: 'center' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {banners.map((banner) => (
                <tr key={banner.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={{ padding: '1rem' }}>
                    <img 
                      src={`/${banner.image}`} 
                      alt={banner.title || 'Banner'} 
                      style={{ width: '120px', height: '60px', objectFit: 'cover', borderRadius: '4px' }}
                      onError={(e) => { e.target.src = '/assets/images/placeholder.jpg'; }}
                    />
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: '600' }}>{banner.title || '-'}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{banner.subtitle || '-'}</div>
                    {banner.link && <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{banner.link}</div>}
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>{banner.position}</td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <button 
                      onClick={() => toggleStatus(banner)}
                      style={{ 
                        padding: '4px 10px', borderRadius: '50px', fontSize: '0.8rem', fontWeight: '600',
                        background: banner.is_active ? 'rgba(40,167,69,0.1)' : 'rgba(220,53,69,0.1)',
                        color: banner.is_active ? 'var(--success)' : 'var(--danger)',
                        border: 'none', cursor: 'pointer'
                      }}
                    >
                      {banner.is_active ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button onClick={() => openEditModal(banner)} className="btn btn-icon btn-outline" style={{ width: '32px', height: '32px' }}>
                        <Edit3 size={16} />
                      </button>
                      <button onClick={() => handleDelete(banner.id)} className="btn btn-icon btn-danger" style={{ width: '32px', height: '32px' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-backdrop active">
          <div className="modal">
            <div className="modal-header">
              <h3>{editingBanner ? 'Edit Banner' : 'Add New Banner'}</h3>
              <button className="modal-close" onClick={closeModal}><X size={20} /></button>
            </div>
            
            <div className="modal-body">
              <form onSubmit={handleSubmit} id="bannerForm">
                
                <div className="form-group" style={{ textAlign: 'center', marginBottom: '2rem' }}>
                  <div 
                    style={{ 
                      width: '100%', height: '160px', border: '2px dashed var(--border)', borderRadius: '8px',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      background: 'var(--background-alt)', cursor: 'pointer', position: 'relative', overflow: 'hidden'
                    }}
                    onClick={() => fileInputRef.current.click()}
                  >
                    {imageFile ? (
                      <img src={URL.createObjectURL(imageFile)} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : editingBanner?.image ? (
                      <img src={`/${editingBanner.image}`} alt="Current" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <>
                        <Upload size={32} color="var(--text-muted)" style={{ marginBottom: '8px' }} />
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Click to upload banner image</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Recommended size: 1920x700px</span>
                      </>
                    )}
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handleImageSelect} accept="image/*" style={{ display: 'none' }} />
                </div>

                <div className="form-group">
                  <label>Title (Optional)</label>
                  <input type="text" name="title" value={form.title} onChange={handleInputChange} placeholder="e.g. Festive Sale" />
                </div>

                <div className="form-group">
                  <label>Subtitle (Optional)</label>
                  <input type="text" name="subtitle" value={form.subtitle} onChange={handleInputChange} placeholder="e.g. Flat 50% Off on Silk Sarees" />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Link (Optional)</label>
                    <input type="text" name="link" value={form.link} onChange={handleInputChange} placeholder="e.g. /products?category=silk" />
                  </div>
                  
                  <div className="form-group">
                    <label>Position / Order</label>
                    <input type="number" name="position" value={form.position} onChange={handleInputChange} min="0" />
                  </div>
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleInputChange} style={{ width: 'auto' }} />
                    <span>Display this banner on the homepage</span>
                  </label>
                </div>
              </form>
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={closeModal}>Cancel</button>
              <button type="submit" form="bannerForm" className="btn btn-primary">
                {editingBanner ? 'Save Changes' : 'Create Banner'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBanners;
