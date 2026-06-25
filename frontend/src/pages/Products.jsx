import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ui/ProductCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import api from '../api/axios';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    categories: [],
    fabrics: [],
    occasions: []
  });

  const category = searchParams.get('category');
  const sort = searchParams.get('sort') || 'created_at';
  const order = searchParams.get('order') || 'DESC';

  useEffect(() => {
    fetchFilters();
    fetchProducts();
  }, [searchParams]);

  const fetchFilters = async () => {
    try {
      const [catRes, filterRes] = await Promise.all([
        api.get('/categories'),
        api.get('/products/filters')
      ]);
      setFilters({
        categories: catRes.data?.data || [],
        fabrics: filterRes.data?.data?.fabrics || [],
        occasions: filterRes.data?.data?.occasions || []
      });
    } catch (error) {
      console.error("Failed to load filters", error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams(searchParams);
      if (!qs.has('limit')) qs.set('limit', '24');
      const res = await api.get(`/products?${qs.toString()}`);
      setProducts(res.data?.data?.products || []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.delete('page'); // Reset to page 1
    setSearchParams(newParams);
  };

  return (
    <div className="container" style={{ padding: '2rem 0' }}>
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h1>Our <span>Collection</span></h1>
        {/* Mobile Filter Toggle */}
        <button 
          className="btn btn-outline filter-toggle-btn"
          onClick={() => setShowFilters(!showFilters)}
          style={{ display: 'none' }}
        >
          <SlidersHorizontal size={18} />
          Filters
        </button>
      </div>

      <div className="products-layout">
        {/* Sidebar Filters */}
        <aside className={`filters-sidebar ${showFilters ? 'mobile-visible' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Filters</h3>
            <button 
              className="filter-close-btn"
              onClick={() => setShowFilters(false)}
              style={{ background: 'none', border: 'none', display: 'none', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>
          <div className="filter-group">
            <h4>Sort By</h4>
            <select 
              value={`${sort}-${order}`}
              onChange={(e) => {
                const [s, o] = e.target.value.split('-');
                const p = new URLSearchParams(searchParams);
                p.set('sort', s);
                p.set('order', o);
                setSearchParams(p);
              }}
              style={{ width: '100%', padding: '0.5rem' }}
            >
              <option value="created_at-DESC">Newest First</option>
              <option value="price-ASC">Price: Low to High</option>
              <option value="price-DESC">Price: High to Low</option>
              <option value="avg_rating-DESC">Top Rated</option>
            </select>
          </div>

          <div className="filter-group" style={{ marginTop: '1.5rem' }}>
            <h4>Category</h4>
            <div className="category-filters" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              <label className={`category-label ${!category ? 'active' : ''}`}>
                <input type="radio" name="category" checked={!category} onChange={() => handleFilterChange('category', '')} style={{ display: 'none' }} />
                All Categories
              </label>
              {filters.categories.map(c => (
                <label key={c.id} className={`category-label ${category === String(c.id) ? 'active' : ''}`}>
                  <input 
                    type="radio" 
                    name="category" 
                    checked={category === String(c.id)} 
                    onChange={() => handleFilterChange('category', c.id)} 
                    style={{ display: 'none' }}
                  />
                  {c.name}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group" style={{ marginTop: '1.5rem' }}>
            <h4>Fabric</h4>
            <select 
              value={searchParams.get('fabric') || ''}
              onChange={(e) => handleFilterChange('fabric', e.target.value)}
              style={{ width: '100%', padding: '0.5rem' }}
            >
              <option value="">All Fabrics</option>
              {filters.fabrics.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>

        </aside>

        {/* Product Grid */}
        <div className="products-grid">
          {loading ? (
            Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)
          ) : products.length === 0 ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
              <h3>No products found.</h3>
              <p>Try adjusting your filters.</p>
              <button onClick={() => setSearchParams({})} className="btn btn-outline">Clear All Filters</button>
            </div>
          ) : (
            products.map(product => <ProductCard key={product.id} product={product} />)
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
