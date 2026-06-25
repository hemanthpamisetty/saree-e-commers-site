import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../components/ui/ProductCard';
import SkeletonCard from '../components/ui/SkeletonCard';
import api from '../api/axios';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banners, setBanners] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const slideInterval = useRef(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [featRes, bannerRes] = await Promise.all([
          api.get('/products?featured=1&limit=4').catch(() => null),
          api.get('/banners').catch(() => null)
        ]);
        
        if (featRes && featRes.data) {
          setFeaturedProducts(featRes.data.data.products || []);
        }
        if (bannerRes && bannerRes.data) {
          setBanners(bannerRes.data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch home data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  useEffect(() => {
    if (banners.length > 1 && !isHovered) {
      slideInterval.current = setInterval(() => {
        setCurrentSlide(prev => (prev === banners.length - 1 ? 0 : prev + 1));
      }, 5000);
    }
    return () => {
      if (slideInterval.current) clearInterval(slideInterval.current);
    };
  }, [banners.length, isHovered]);

  const nextSlide = () => {
    setCurrentSlide(prev => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide(prev => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  return (
    <div>
      {/* Hero Section / Banner Slider */}
      {banners.length > 0 ? (
        <section 
          className="hero hero-slider" 
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {banners.map((banner, index) => (
            <div key={banner.id} className={`hero-slide ${currentSlide === index ? 'active' : ''}`}>
              <div className="hero-slide-bg" style={{ backgroundImage: `url(/${banner.image})` }}></div>
              <div className="container hero-container" style={{ position: 'relative', zIndex: 2 }}>
                <div className="hero-slide-content">
                  {banner.subtitle && <p className="subtitle">{banner.subtitle}</p>}
                  {banner.title && <h1>{banner.title}</h1>}
                  <div style={{ marginTop: '2rem' }}>
                    {banner.link ? (
                      <Link to={banner.link} className="btn btn-primary">Shop Now</Link>
                    ) : (
                      <Link to="/products" className="btn btn-primary">Shop Collection</Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {banners.length > 1 && (
            <>
              <div className="hero-arrows">
                <button className="hero-arrow" style={{ pointerEvents: 'auto' }} onClick={prevSlide}>
                  <ChevronLeft size={30} />
                </button>
                <button className="hero-arrow" style={{ pointerEvents: 'auto' }} onClick={nextSlide}>
                  <ChevronRight size={30} />
                </button>
              </div>
              <div className="hero-dots">
                {banners.map((_, index) => (
                  <button 
                    key={index} 
                    className={`hero-dot ${currentSlide === index ? 'active' : ''}`}
                    onClick={() => goToSlide(index)}
                  ></button>
                ))}
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="hero">
          <div className="container hero-container">
            <div className="hero-content animate-on-scroll">
              <h1>Weave Your Own <span>Story</span></h1>
              <p>Discover our exclusive collection of handwoven pure silk sarees from the heart of India. Tradition meets modern elegance.</p>
              <Link to="/products" className="btn btn-primary">Shop Collection</Link>
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="section">
        <div className="container">
          <div className="section-header text-center">
            <h2>Featured <span>Collection</span></h2>
            <p>Handpicked authentic sarees for your special moments</p>
          </div>
          <div className="products-grid">
            {loading ? (
              Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
            ) : (
              featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
          <div className="text-center" style={{ marginTop: '3rem' }}>
            <Link to="/products" className="btn btn-outline">View All Products</Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section bg-light">
        <div className="container">
          <div className="section-header text-center">
            <h2>Shop by <span>Category</span></h2>
          </div>
          <div className="categories-grid responsive-grid-admin" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
            {[
              { id: 1, name: 'Silk Sarees', img: '/assets/images/categories/silk.jpg' },
              { id: 2, name: 'Cotton Sarees', img: '/assets/images/categories/cotton.jpg' },
              { id: 4, name: 'Bridal Sarees', img: '/assets/images/categories/bridal.jpg' },
              { id: 7, name: 'Party Wear', img: '/assets/images/categories/partywear.jpg' }
            ].map(cat => (
              <Link to={`/products?category=${cat.id}`} key={cat.id} className="category-card" style={{ position: 'relative', overflow: 'hidden', borderRadius: '8px' }}>
                <img src={cat.img} alt={cat.name} style={{ width: '100%', height: '300px', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '1rem', background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', color: 'white', textAlign: 'center' }}>
                  <h3 style={{ margin: 0, color: '#FFD700' }}>{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
