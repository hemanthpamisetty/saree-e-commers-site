import React, { useState, useEffect, useRef } from 'react';
import { Plus, Upload, Trash2, Edit3, X, FileSpreadsheet, Download, Star } from 'lucide-react';
import api from '../../api/axios';
import { formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx/xlsx.mjs';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExcelModal, setShowExcelModal] = useState(false);
  const [excelData, setExcelData] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const fileInputRef = useRef(null);
  const excelInputRef = useRef(null);

  const emptyForm = {
    name: '', description: '', price: '', discount: '0', stock: '10',
    category_id: '', fabric: '', color: '', occasion: '', weave: '',
    state_origin: '', brand: 'Sri Venkateshwara', weight: '', length: '5.5 meters',
    blouse_piece: true, care_instructions: '', is_featured: false,
    is_bestseller: false, is_new_arrival: true
  };
  const [form, setForm] = useState(emptyForm);
  const [imageFiles, setImageFiles] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products?limit=100');
      setProducts(res.data.data.products || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      if (res.data && res.data.data) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    setImageFiles(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) {
      toast.error('Product name and price are required');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        if (form[key] !== '' && form[key] !== null && form[key] !== undefined) {
          formData.append(key, form[key]);
        }
      });
      imageFiles.forEach(file => {
        formData.append('images', file);
      });

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Product updated successfully!');
      } else {
        await api.post('/products', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Product added successfully!');
      }

      setShowAddModal(false);
      setForm(emptyForm);
      setImageFiles([]);
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.message || 'Failed to save product');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      discount: product.discount || '0',
      stock: product.stock || '10',
      category_id: product.category_id || '',
      fabric: product.fabric || '',
      color: product.color || '',
      occasion: product.occasion || '',
      weave: product.weave || '',
      state_origin: product.state_origin || '',
      brand: product.brand || 'Sri Venkateshwara',
      weight: product.weight || '',
      length: product.length || '5.5 meters',
      blouse_piece: product.blouse_piece ?? true,
      care_instructions: product.care_instructions || '',
      is_featured: product.is_featured ?? false,
      is_bestseller: product.is_bestseller ?? false,
      is_new_arrival: product.is_new_arrival ?? false
    });
    setImageFiles([]);
    setShowAddModal(true);
  };

  // ===== EXCEL UPLOAD =====
  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target.result, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        if (data.length === 0) {
          toast.error('Excel file is empty');
          return;
        }

        // Validate required columns
        const firstRow = data[0];
        if (!firstRow.name && !firstRow.Name && !firstRow.product_name && !firstRow['Product Name']) {
          toast.error('Excel must have a "name" or "Product Name" column');
          return;
        }

        // Normalize column names
        const normalized = data.map(row => ({
          id: row.id || row.ID || row.Id || null,
          name: row.name || row.Name || row.product_name || row['Product Name'] || '',
          price: parseFloat(row.price || row.Price || row['Price (₹)'] || 0),
          discount: parseFloat(row.discount || row.Discount || 0),
          stock: parseInt(row.stock || row.Stock || row.Quantity || 10),
          description: row.description || row.Description || '',
          fabric: row.fabric || row.Fabric || '',
          color: row.color || row.Color || '',
          occasion: row.occasion || row.Occasion || '',
          weave: row.weave || row.Weave || '',
          state_origin: row.state_origin || row['State Origin'] || row.Origin || '',
          brand: row.brand || row.Brand || 'Sri Venkateshwara',
          rating: parseFloat(row.rating || row.Rating || 0),
        }));

        setExcelData(normalized);
        setShowExcelModal(true);
        toast.success(`${normalized.length} products found in Excel`);
      } catch (err) {
        toast.error('Failed to parse Excel file');
        console.error(err);
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  const handleBulkUpload = async () => {
    if (excelData.length === 0) return;
    setUploading(true);
    let success = 0;
    let updated = 0;
    let failed = 0;

    for (const product of excelData) {
      try {
        if (!product.name || product.price === undefined) {
          failed++;
          continue;
        }
        const formData = new FormData();
        Object.keys(product).forEach(key => {
          if (key !== 'id' && product[key] !== '' && product[key] !== null && product[key] !== undefined) {
            formData.append(key, product[key]);
          }
        });
        
        if (product.id) {
          // Update existing product
          await api.put(`/products/${product.id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          updated++;
        } else {
          // Create new product
          formData.append('is_new_arrival', true);
          await api.post('/products', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          success++;
        }
      } catch (err) {
        failed++;
      }
    }

    toast.success(`${success} added, ${updated} updated! ${failed > 0 ? `${failed} failed.` : ''}`);
    setShowExcelModal(false);
    setExcelData([]);
    fetchProducts();
    setUploading(false);
  };

  const downloadSampleExcel = () => {
    const sampleData = [
      { 'ID': '', 'Product Name': 'Kanjivaram Silk Saree - Red', 'Price': 15999, 'Discount': 10, 'Stock': 25, 'Fabric': 'Silk', 'Color': 'Red', 'Occasion': 'Wedding', 'Rating': 4.5, 'Description': 'Premium handwoven Kanjivaram silk saree (Leave ID blank to CREATE)' },
      { 'ID': '12', 'Product Name': 'Banarasi Cotton Saree', 'Price': 3499, 'Discount': 5, 'Stock': 50, 'Fabric': 'Cotton', 'Color': 'Blue', 'Occasion': 'Casual', 'Rating': 4.0, 'Description': 'Lightweight daily wear cotton saree (Provide ID to UPDATE)' },
    ];
    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, 'sample_products.xlsx');
    toast.success('Sample Excel downloaded!');
  };

  const exportProductsToExcel = () => {
    if (products.length === 0) {
      toast.error('No products to export');
      return;
    }
    const exportData = products.map(p => ({
      'ID': p.id,
      'Product Name': p.name,
      'Price': p.price,
      'Discount': p.discount,
      'Stock': p.stock,
      'Fabric': p.fabric || '',
      'Color': p.color || '',
      'Occasion': p.occasion || '',
      'Weave': p.weave || '',
      'State Origin': p.state_origin || '',
      'Brand': p.brand || '',
      'Rating': p.rating || 0,
      'Description': p.description || ''
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    XLSX.writeFile(wb, 'sri_sarees_products_export.xlsx');
    toast.success('Products exported successfully!');
  };

  // ===== STYLES =====
  const s = {
    page: { padding: '2rem' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' },
    btnGroup: { display: 'flex', gap: '0.8rem', flexWrap: 'wrap' },
    btn: { display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.7rem 1.2rem', borderRadius: '8px', fontWeight: '600', fontSize: '0.88rem', cursor: 'pointer', border: 'none', transition: 'all 0.2s' },
    btnPrimary: { background: '#8b0000', color: '#fff' },
    btnGreen: { background: '#16a34a', color: '#fff' },
    btnOutline: { background: '#fff', color: '#333', border: '1.5px solid #ddd' },
    table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
    th: { padding: '0.9rem 1rem', color: '#666', fontSize: '0.82rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '2px solid #eef' },
    td: { padding: '0.8rem 1rem', borderBottom: '1px solid #f2f2f2', fontSize: '0.9rem' },
    productImg: { width: '50px', height: '60px', objectFit: 'cover', borderRadius: '8px', background: '#f5f5f5' },
    badge: (bg, color) => ({ padding: '0.3rem 0.7rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: '600', background: bg, color: color, display: 'inline-block' }),
    // Modal
    overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 },
    modal: { background: '#fff', borderRadius: '16px', padding: '2rem', width: '90%', maxWidth: '700px', maxHeight: '85vh', overflowY: 'auto', position: 'relative' },
    modalLarge: { background: '#fff', borderRadius: '16px', padding: '2rem', width: '95%', maxWidth: '950px', maxHeight: '85vh', overflowY: 'auto', position: 'relative' },
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
    formGroup: { display: 'flex', flexDirection: 'column', gap: '0.3rem' },
    label: { fontSize: '0.82rem', fontWeight: '600', color: '#555' },
    input: { padding: '0.6rem 0.8rem', border: '1.5px solid #ddd', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', width: '100%' },
    stars: { display: 'flex', gap: '2px' }
  };

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading products...</div>;
  }

  return (
    <div style={s.page}>
      {/* Header */}
      <div style={s.header}>
        <div>
          <h2 style={{ margin: 0 }}>Products</h2>
          <p style={{ margin: '0.3rem 0 0', color: '#888', fontSize: '0.9rem' }}>{products.length} total products</p>
        </div>
        <div style={s.btnGroup}>
          <button style={{ ...s.btn, ...s.btnOutline }} onClick={exportProductsToExcel}>
            <Download size={16} /> Export CSV/Excel
          </button>
          <button style={{ ...s.btn, ...s.btnOutline }} onClick={downloadSampleExcel}>
            <Download size={16} /> Sample Excel
          </button>
          <button style={{ ...s.btn, ...s.btnGreen }} onClick={() => excelInputRef.current?.click()}>
            <FileSpreadsheet size={16} /> Upload Excel
          </button>
          <button style={{ ...s.btn, ...s.btnPrimary }} onClick={() => { setEditingProduct(null); setForm(emptyForm); setImageFiles([]); setShowAddModal(true); }}>
            <Plus size={16} /> Add Product
          </button>
          <input ref={excelInputRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleExcelUpload} style={{ display: 'none' }} />
        </div>
      </div>

      {/* Product Table */}
      <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={s.table}>
            <thead>
              <tr style={{ background: '#fafbfc' }}>
                <th style={s.th}>Product</th>
                <th style={s.th}>Price</th>
                <th style={s.th}>Stock</th>
                <th style={s.th}>Rating</th>
                <th style={s.th}>Status</th>
                <th style={s.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id} style={{ transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#fafbfc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={s.td}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      {product.image ? (
                        <img src={`${api.defaults.baseURL?.replace('/api', '') || ''}${product.image}`} alt="" style={s.productImg} />
                      ) : (
                        <div style={{ ...s.productImg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: '0.7rem' }}>No img</div>
                      )}
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{product.name}</div>
                        <div style={{ color: '#999', fontSize: '0.78rem' }}>{product.fabric || 'N/A'} · {product.color || 'N/A'}</div>
                      </div>
                    </div>
                  </td>
                  <td style={s.td}>
                    <div style={{ fontWeight: '600' }}>{formatPrice(product.price)}</div>
                    {product.discount > 0 && <div style={{ fontSize: '0.78rem', color: '#16a34a' }}>{product.discount}% off</div>}
                  </td>
                  <td style={s.td}>
                    <span style={s.badge(product.stock > 10 ? '#e6f4ea' : product.stock > 0 ? '#fff0e0' : '#fce8e8', product.stock > 10 ? '#1e8e3e' : product.stock > 0 ? '#e65100' : '#d32f2f')}>
                      {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                    </span>
                  </td>
                  <td style={s.td}>
                    <div style={s.stars}>
                      {[1,2,3,4,5].map(n => (
                        <Star key={n} size={14} fill={n <= Math.round(product.avg_rating || 0) ? '#ffc107' : 'none'} color={n <= Math.round(product.avg_rating || 0) ? '#ffc107' : '#ddd'} />
                      ))}
                    </div>
                    <span style={{ fontSize: '0.78rem', color: '#888' }}>{Number(product.avg_rating || 0).toFixed(1)} ({product.total_reviews || 0})</span>
                  </td>
                  <td style={s.td}>
                    <span style={s.badge(product.is_active ? '#e6f4ea' : '#fce8e8', product.is_active ? '#1e8e3e' : '#d32f2f')}>
                      {product.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleEdit(product)} style={{ background: '#eef2ff', color: '#4f46e5', border: 'none', borderRadius: '6px', padding: '0.4rem 0.6rem', cursor: 'pointer' }} title="Edit">
                        <Edit3 size={15} />
                      </button>
                      <button onClick={() => handleDelete(product.id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '6px', padding: '0.4rem 0.6rem', cursor: 'pointer' }} title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: '#888' }}>No products yet. Click "Add Product" or "Upload Excel" to get started!</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===== ADD/EDIT PRODUCT MODAL ===== */}
      {showAddModal && (
        <div style={s.overlay} onClick={() => setShowAddModal(false)}>
          <div style={s.modal} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0 }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={22} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="responsive-grid-2" style={s.formGrid}>
                <div style={{ ...s.formGroup, gridColumn: '1 / -1' }}>
                  <label style={s.label}>Product Name *</label>
                  <input style={s.input} value={form.name} onChange={e => handleFormChange('name', e.target.value)} placeholder="e.g. Kanjivaram Silk Saree" required />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Price (₹) *</label>
                  <input style={s.input} type="number" value={form.price} onChange={e => handleFormChange('price', e.target.value)} placeholder="e.g. 15999" required />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Discount (%)</label>
                  <input style={s.input} type="number" value={form.discount} onChange={e => handleFormChange('discount', e.target.value)} placeholder="e.g. 10" />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Stock</label>
                  <input style={s.input} type="number" value={form.stock} onChange={e => handleFormChange('stock', e.target.value)} placeholder="e.g. 25" />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Fabric</label>
                  <input style={s.input} value={form.fabric} onChange={e => handleFormChange('fabric', e.target.value)} placeholder="e.g. Silk, Cotton" />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Color</label>
                  <input style={s.input} value={form.color} onChange={e => handleFormChange('color', e.target.value)} placeholder="e.g. Red, Gold" />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Occasion</label>
                  <input style={s.input} value={form.occasion} onChange={e => handleFormChange('occasion', e.target.value)} placeholder="e.g. Wedding, Party" />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Weave</label>
                  <input style={s.input} value={form.weave} onChange={e => handleFormChange('weave', e.target.value)} placeholder="e.g. Handloom" />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Category</label>
                  <select style={s.input} value={form.category_id} onChange={e => handleFormChange('category_id', e.target.value)}>
                    <option value="">Select Category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Brand</label>
                  <input style={s.input} value={form.brand} onChange={e => handleFormChange('brand', e.target.value)} />
                </div>
                <div style={{ ...s.formGroup, gridColumn: '1 / -1' }}>
                  <label style={s.label}>Description</label>
                  <textarea style={{ ...s.input, minHeight: '70px', resize: 'vertical' }} value={form.description} onChange={e => handleFormChange('description', e.target.value)} placeholder="Product description..." />
                </div>
                <div style={{ ...s.formGroup, gridColumn: '1 / -1' }}>
                  <label style={s.label}>Product Images (up to 5)</label>
                  <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={handleImageSelect} style={s.input} />
                  {imageFiles.length > 0 && <span style={{ fontSize: '0.8rem', color: '#16a34a' }}>{imageFiles.length} file(s) selected</span>}
                  
                  {/* Show existing images if editing and no new files selected */}
                  {editingProduct && imageFiles.length === 0 && (
                      <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                          {(() => {
                              let existingImages = [];
                              try {
                                  if (Array.isArray(editingProduct.images)) existingImages = editingProduct.images;
                                  else if (typeof editingProduct.images === 'string') existingImages = JSON.parse(editingProduct.images || '[]');
                              } catch(e) {}
                              
                              if (existingImages.length === 0 && editingProduct.image) {
                                  existingImages = [editingProduct.image];
                              }
                              
                              return existingImages.map((img, idx) => (
                                  <img key={idx} src={img} alt="Existing product image" style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #ddd' }} />
                              ));
                          })()}
                      </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', gridColumn: '1 / -1', flexWrap: 'wrap' }}>
                  {[{ key: 'is_featured', label: 'Featured' }, { key: 'is_bestseller', label: 'Bestseller' }, { key: 'is_new_arrival', label: 'New Arrival' }].map(toggle => (
                    <label key={toggle.key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                      <input type="checkbox" checked={form[toggle.key]} onChange={e => handleFormChange(toggle.key, e.target.checked)} />
                      {toggle.label}
                    </label>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowAddModal(false)} style={{ ...s.btn, ...s.btnOutline }}>Cancel</button>
                <button type="submit" disabled={uploading} style={{ ...s.btn, ...s.btnPrimary, opacity: uploading ? 0.6 : 1 }}>
                  {uploading ? 'Saving...' : editingProduct ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===== EXCEL PREVIEW MODAL ===== */}
      {showExcelModal && (
        <div style={s.overlay} onClick={() => setShowExcelModal(false)}>
          <div style={s.modalLarge} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ margin: 0 }}>Excel Import Preview</h3>
                <p style={{ margin: '0.3rem 0 0', color: '#888', fontSize: '0.85rem' }}>{excelData.length} products ready to import</p>
              </div>
              <button onClick={() => setShowExcelModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={22} /></button>
            </div>
            <div style={{ overflowX: 'auto', maxHeight: '50vh', borderRadius: '8px', border: '1px solid #eee' }}>
              <table style={s.table}>
                <thead>
                  <tr style={{ background: '#fafbfc', position: 'sticky', top: 0 }}>
                    <th style={s.th}>#</th>
                    <th style={s.th}>Product Name</th>
                    <th style={s.th}>Price</th>
                    <th style={s.th}>Discount</th>
                    <th style={s.th}>Stock</th>
                    <th style={s.th}>Fabric</th>
                    <th style={s.th}>Color</th>
                    <th style={s.th}>Rating</th>
                    <th style={s.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {excelData.map((row, i) => (
                    <tr key={i}>
                      <td style={s.td}>{i + 1}</td>
                      <td style={{ ...s.td, fontWeight: '600', maxWidth: '200px' }}>{row.name}</td>
                      <td style={s.td}>{formatPrice(row.price)}</td>
                      <td style={s.td}>{row.discount}%</td>
                      <td style={s.td}>{row.stock}</td>
                      <td style={s.td}>{row.fabric || '-'}</td>
                      <td style={s.td}>{row.color || '-'}</td>
                      <td style={s.td}>
                        <div style={s.stars}>
                          {[1,2,3,4,5].map(n => (
                            <Star key={n} size={12} fill={n <= Math.round(row.rating || 0) ? '#ffc107' : 'none'} color={n <= Math.round(row.rating || 0) ? '#ffc107' : '#ddd'} />
                          ))}
                        </div>
                      </td>
                      <td style={s.td}>
                        {row.name && row.price ? (
                          <span style={s.badge('#e6f4ea', '#1e8e3e')}>Ready</span>
                        ) : (
                          <span style={s.badge('#fff0e0', '#e65100')}>Missing data</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1.5rem' }}>
              <button onClick={() => setShowExcelModal(false)} style={{ ...s.btn, ...s.btnOutline }}>Cancel</button>
              <button onClick={handleBulkUpload} disabled={uploading} style={{ ...s.btn, ...s.btnGreen, opacity: uploading ? 0.6 : 1 }}>
                <Upload size={16} /> {uploading ? 'Importing...' : `Import ${excelData.length} Products`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
