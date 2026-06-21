import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShoppingBag, Zap, Shield, Truck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import './Home.css'

const features = [
  { icon: Truck,      title: 'Free Shipping',     desc: 'On all orders over $50',     color: 'cyan' },
  { icon: Shield,     title: 'Secure Payments',   desc: '256-bit SSL encryption',     color: 'violet' },
  { icon: Zap,        title: 'Fast Delivery',     desc: '2-3 business days',          color: 'warning' },
  { icon: ShoppingBag,title: 'Easy Returns',      desc: '30-day hassle-free returns', color: 'success' },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const [{ data: products }, { data: cats }] = await Promise.all([
        supabase.from('products').select('*, category:categories(name)').eq('is_featured', true).eq('is_active', true).limit(8),
        supabase.from('categories').select('*').limit(6)
      ])
      setFeatured(products || [])
      setCategories(cats || [])
      setLoading(false)
    }
    fetchData()
  }, [])

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />
          <div className="hero-grid" />
        </div>
        <div className="container hero-content">
          <div className="hero-badge">
            <Zap size={12} /> New Season — Summer 2025
          </div>
          <h1 className="hero-title">
            Shop the Future.<br />
            <span className="hero-gradient-text">Premium Products</span>,<br />
            Unbeatable Prices.
          </h1>
          <p className="hero-subtitle">
            Discover thousands of curated products across electronics, fashion, sports, and more.
            Fast shipping. Easy returns. Guaranteed satisfaction.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary btn-lg">
              Shop Now <ArrowRight size={18} />
            </Link>
            <Link to="/products?featured=true" className="btn btn-secondary btn-lg">
              Featured Picks
            </Link>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><span className="stat-num">10K+</span><span className="stat-desc">Products</span></div>
            <div className="hero-stat-divider" />
            <div className="hero-stat"><span className="stat-num">50K+</span><span className="stat-desc">Happy Customers</span></div>
            <div className="hero-stat-divider" />
            <div className="hero-stat"><span className="stat-num">4.9★</span><span className="stat-desc">Average Rating</span></div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <div className={`feature-icon feature-icon-${f.color}`}>
                  <f.icon size={22} />
                </div>
                <div>
                  <h3 className="feature-title">{f.title}</h3>
                  <p className="feature-desc">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Find exactly what you're looking for</p>
            <div className="categories-grid">
              {categories.map(cat => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.id}`}
                  className="category-card"
                >
                  <span className="category-icon">{cat.icon}</span>
                  <span className="category-name">{cat.name}</span>
                  <ArrowRight size={14} className="category-arrow" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="section">
        <div className="container">
          <div className="flex justify-between items-center" style={{marginBottom:'var(--space-xl)'}}>
            <div>
              <h2 className="section-title" style={{marginBottom:0}}>Featured Products</h2>
              <p className="section-subtitle" style={{marginBottom:0}}>Hand-picked by our team</p>
            </div>
            <Link to="/products" className="btn btn-outline">
              View All <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="loading-screen"><div className="spinner" /></div>
          ) : featured.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📦</div>
              <h3>No products yet</h3>
              <p>Run the SQL migration script to add products.</p>
            </div>
          ) : (
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="section">
        <div className="container">
          <div className="cta-banner">
            <div className="cta-bg" />
            <div className="cta-content">
              <h2 className="cta-title">Ready to Start Shopping?</h2>
              <p className="cta-desc">Join 50,000+ happy customers and experience next-level online shopping.</p>
              <Link to="/products" className="btn btn-primary btn-lg">
                Explore All Products <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
