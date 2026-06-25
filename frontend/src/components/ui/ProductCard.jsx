import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import StarRating from './StarRating';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const discountedPrice = product.discount > 0
    ? product.price * (1 - product.discount / 100)
    : product.price;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast.error('Please log in to add items to cart');
      navigate('/login');
      return;
    }
    
    try {
      await addToCart(product.id, 1);
      toast.success('Added to cart! 🛒');
    } catch (err) {
      toast.error(err.message || 'Failed to add to cart');
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast.error('Please log in to use wishlist');
      navigate('/login');
      return;
    }
    
    try {
      await api.post('/wishlist/add', { product_id: product.id });
      toast.success('Wishlist updated! ♡');
    } catch (err) {
      toast.error(err.message || 'Failed to update wishlist');
    }
  };

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-card-image">
        <img 
          src={product.image || '/assets/images/placeholder-saree.jpg'}
          alt={product.name}
          loading="lazy"
          onError={(e) => { e.target.src = '/assets/images/placeholder-saree.jpg'; }}
        />
        {product.discount > 0 && <span className="product-badge badge-sale">-{product.discount}%</span>}
        {product.is_new_arrival === 1 && <span className="product-badge badge-new">New</span>}
        {product.is_featured === 1 && <span className="product-badge badge-featured">Featured</span>}
        
        <div className="product-card-actions">
          <button className="btn-icon-card" onClick={handleWishlist} title="Add to Wishlist">
            <Heart size={18} />
          </button>
          <button className="btn-icon-card" onClick={handleAddToCart} title="Add to Cart">
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
      
      <div className="product-card-body">
        <p className="product-card-category">{product.category_name || product.fabric || 'Saree'}</p>
        <h3 className="product-card-title">{product.name}</h3>
        <div className="product-card-rating">
          <StarRating rating={product.avg_rating || 0} />
          <span className="count">({product.total_reviews || 0})</span>
        </div>
        <div className="product-card-price">
          <span className="current-price">{formatPrice(discountedPrice)}</span>
          {product.discount > 0 && <span className="original-price">{formatPrice(product.price)}</span>}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
