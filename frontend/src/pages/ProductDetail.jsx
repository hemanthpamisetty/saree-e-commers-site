import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { formatPrice } from '../utils/helpers';
import StarRating from '../components/ui/StarRating';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ProductCard from '../components/ui/ProductCard';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState('');

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    fetchProduct();
    window.scrollTo(0,0);
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/products/${id}`);
      const data = res.data?.data;
      setProduct(data);
      setActiveImage(data?.image || '/assets/images/placeholder-saree.jpg');
    } catch (error) {
      toast.error('Failed to load product details');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.error('Please log in first');
      navigate('/login');
      return;
    }
    try {
      await addToCart(product.id, quantity);
      toast.success('Added to cart!');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to submit a review');
      navigate('/login');
      return;
    }
    if (reviewRating === 0) {
      toast.error('Please select a star rating');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post('/reviews', { product_id: product.id, rating: reviewRating, comment: reviewComment });
      toast.success('Review submitted successfully!');
      setReviewRating(0);
      setReviewComment('');
      fetchProduct(); // refresh to get new reviews
    } catch (error) {
      toast.error(error.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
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

  if (loading) return <LoadingSpinner fullScreen />;
  if (!product) return null;

  const discountedPrice = product.discount > 0 
    ? product.price * (1 - product.discount / 100) 
    : product.price;

  // Parse images JSON safely
  let gallery = [];
  if (Array.isArray(product.images)) {
    gallery = [...product.images];
  } else if (typeof product.images === 'string' && product.images.length > 0) {
    try {
      gallery = JSON.parse(product.images);
    } catch (e) {
      console.error('Failed to parse product images:', e);
    }
  }
  
  // Ensure the main image is always first in the gallery
  if (product.image && !gallery.includes(product.image)) {
    gallery.unshift(product.image);
  }

  return (
    <div className="container" style={{ padding: '3rem 0' }}>
      <div className="product-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
        
        {/* Images */}
        <div className="product-gallery">
          <img 
            src={activeImage} 
            alt={product.name} 
            style={{ width: '100%', borderRadius: '8px', objectFit: 'cover' }}
            onError={(e) => e.target.src = '/assets/images/placeholder-saree.jpg'}
          />
          <div className="gallery-thumbs" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            {gallery.map((img, i) => (
              <img 
                key={i} 
                src={img} 
                alt="Thumbnail" 
                onClick={() => setActiveImage(img)}
                style={{ 
                  width: '80px', height: '80px', objectFit: 'cover', cursor: 'pointer',
                  border: activeImage === img ? '2px solid var(--primary-color)' : '1px solid #ddd'
                }} 
              />
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="product-info">
          <p className="category-label" style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>
            {product.category_name}
          </p>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{product.name}</h1>
          
          <div className="rating" style={{ marginBottom: '1.5rem' }}>
            <StarRating rating={product.avg_rating} />
            <span style={{ marginLeft: '0.5rem', color: '#666' }}>({product.total_reviews} reviews)</span>
          </div>

          <div className="price-box" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
            <span style={{ fontWeight: 'bold', color: 'var(--primary-color)' }}>{formatPrice(discountedPrice)}</span>
            {product.discount > 0 && (
              <span style={{ textDecoration: 'line-through', color: '#999', marginLeft: '1rem', fontSize: '1.2rem' }}>
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <p style={{ color: '#555', lineHeight: '1.6', marginBottom: '2rem' }}>{product.description}</p>

          <div className="product-attributes" style={{ marginBottom: '2rem', background: '#f9f9f9', padding: '1.5rem', borderRadius: '8px' }}>
            <h3 style={{ marginBottom: '1rem' }}>Details</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <li><strong>Fabric:</strong> {product.fabric}</li>
              <li><strong>Color:</strong> {product.color}</li>
              <li><strong>Occasion:</strong> {product.occasion}</li>
              <li><strong>Length:</strong> {product.length}</li>
              <li><strong>Wash Care:</strong> {product.care_instructions}</li>
              <li><strong>Availability:</strong> {product.stock > 0 ? <span style={{color:'green'}}>In Stock</span> : <span style={{color:'red'}}>Out of Stock</span>}</li>
            </ul>
          </div>

          {product.stock > 0 && (
            <div className="actions responsive-flex-wrap" style={{ display: 'flex', gap: '1rem' }}>
              <div className="qty-selector" style={{ display: 'flex', border: '1px solid #ddd', borderRadius: '4px' }}>
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} style={{ padding: '0.8rem 1rem', background: 'none', border: 'none', cursor: 'pointer' }}>-</button>
                <input type="text" value={quantity} readOnly style={{ width: '50px', textAlign: 'center', border: 'none', borderLeft: '1px solid #ddd', borderRight: '1px solid #ddd' }} />
                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} style={{ padding: '0.8rem 1rem', background: 'none', border: 'none', cursor: 'pointer' }}>+</button>
              </div>
              <button onClick={handleAddToCart} className="btn btn-primary" style={{ flex: 1 }}>
                Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section style={{ marginTop: '4rem', padding: '3rem', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '2rem', textAlign: 'center' }}>Customer Reviews</h2>
        
        <div className="responsive-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '4rem' }}>
          {/* Write a Review */}
          <div style={{ background: '#f9f9fb', padding: '2rem', borderRadius: '12px', height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.3rem' }}>Write a Review</h3>
            {!user ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <p style={{ color: '#666', marginBottom: '1rem' }}>Please log in to share your thoughts.</p>
                <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ width: '100%' }}>Log In to Review</button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Overall Rating *</label>
                  <div style={{ display: 'flex', gap: '4px' }} onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star 
                        key={star} 
                        size={28} 
                        style={{ cursor: 'pointer', transition: 'all 0.15s' }}
                        fill={(hoverRating || reviewRating) >= star ? '#ffc107' : 'transparent'}
                        color={(hoverRating || reviewRating) >= star ? '#ffc107' : '#ddd'}
                        onMouseEnter={() => setHoverRating(star)}
                        onClick={() => setReviewRating(star)}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>Your Review (Optional)</label>
                  <textarea 
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="What did you like or dislike? How was the fabric?"
                    style={{ width: '100%', minHeight: '120px', padding: '1rem', borderRadius: '8px', border: '1px solid #ddd', outline: 'none', resize: 'vertical' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={submittingReview} style={{ padding: '0.8rem', fontWeight: 'bold' }}>
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>

          {/* Review List */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', paddingBottom: '2rem', borderBottom: '1px solid #f0f0f0', marginBottom: '2rem' }}>
              <div>
                <div style={{ fontSize: '3.5rem', fontWeight: 'bold', color: '#333', lineHeight: '1' }}>{Number(product.avg_rating || 0).toFixed(1)}</div>
                <div style={{ color: '#888', marginTop: '0.5rem' }}>{product.total_reviews} Reviews</div>
              </div>
              <div>
                <StarRating rating={product.avg_rating || 0} />
              </div>
            </div>

            {(!product.reviews || product.reviews.length === 0) ? (
              <p style={{ color: '#888', fontStyle: 'italic' }}>No reviews yet. Be the first to review this product!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                {product.reviews.map(review => (
                  <div key={review.id} className="responsive-flex-wrap" style={{ display: 'flex', gap: '1.5rem' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'linear-gradient(135deg, #111c44, #8b0000)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0 }}>
                      {review.user_name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div>
                          <div style={{ fontWeight: '700', fontSize: '1.1rem', color: '#333' }}>{review.user_name}</div>
                          <div style={{ color: '#999', fontSize: '0.85rem', marginTop: '2px' }}>{timeAgo(review.created_at)}</div>
                        </div>
                        <StarRating rating={review.rating} />
                      </div>
                      {review.comment && (
                        <p style={{ color: '#555', lineHeight: '1.6', margin: '0.5rem 0 0' }}>{review.comment}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {product.related && product.related.length > 0 && (
        <section style={{ marginTop: '5rem' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>You May Also Like</h2>
          <div className="products-grid">
            {product.related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
