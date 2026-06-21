import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShoppingCart, Star, Package, Shield, Truck, Plus, Minus } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCart } from '../context/CartContext'
import './ProductDetail.css'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from('products')
        .select('*, category:categories(name, slug)')
        .eq('id', id)
        .single()
      setProduct(data)
      setLoading(false)
    }
    fetch()
  }, [id])

  async function handleAddToCart() {
    setAdding(true)
    await addToCart(product, quantity)
    setAdding(false)
  }

  if (loading) return <div className="loading-screen" style={{minHeight:'80vh'}}><div className="spinner" /></div>
  if (!product) return (
    <div className="page-wrapper">
      <div className="container empty-state">
        <div className="empty-state-icon">😕</div>
        <h3>Product not found</h3>
        <Link to="/products" className="btn btn-primary">Back to Shop</Link>
      </div>
    </div>
  )

  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : null

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/products">Products</Link>
          {product.category && <><span>/</span><Link to={`/products?category=${product.category_id}`}>{product.category.name}</Link></>}
          <span>/</span>
          <span className="breadcrumb-current">{product.name}</span>
        </div>

        {/* Back */}
        <button className="btn btn-ghost btn-sm" style={{marginBottom:'1.5rem'}} onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Product Layout */}
        <div className="detail-layout">
          {/* Image */}
          <div className="detail-image-wrap">
            {discount && <div className="detail-discount-badge">-{discount}% OFF</div>}
            <img
              src={product.image_url || 'https://via.placeholder.com/600'}
              alt={product.name}
              className="detail-image"
            />
          </div>

          {/* Info */}
          <div className="detail-info">
            {product.category && (
              <Link to={`/products?category=${product.category_id}`} className="detail-category">
                {product.category.name}
              </Link>
            )}

            <h1 className="detail-title">{product.name}</h1>

            {/* Stars */}
            <div className="detail-rating">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className={i < 4 ? 'star-filled' : 'star-empty'} fill={i < 4 ? 'currentColor' : 'none'} />
              ))}
              <span className="detail-rating-text">4.0 (42 reviews)</span>
            </div>

            {/* Price */}
            <div className="detail-price-section">
              <span className="detail-price">${product.price.toFixed(2)}</span>
              {product.original_price && (
                <span className="detail-original-price">${product.original_price.toFixed(2)}</span>
              )}
              {discount && <span className="badge badge-error">Save {discount}%</span>}
            </div>

            {/* Description */}
            <p className="detail-description">{product.description}</p>

            {/* Stock */}
            <div className={`stock-badge ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
              <Package size={14} />
              {product.stock > 0
                ? `In Stock (${product.stock} available)`
                : 'Out of Stock'}
            </div>

            {/* Quantity */}
            {product.stock > 0 && (
              <div className="quantity-section">
                <span className="qty-label">Quantity</span>
                <div className="qty-controls">
                  <button className="qty-btn" onClick={() => setQuantity(q => Math.max(1, q - 1))}><Minus size={14} /></button>
                  <span className="qty-value">{quantity}</span>
                  <button className="qty-btn" onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}><Plus size={14} /></button>
                </div>
              </div>
            )}

            {/* Add to Cart */}
            <button
              id="add-to-cart-detail"
              className="btn btn-primary btn-lg detail-cart-btn"
              onClick={handleAddToCart}
              disabled={product.stock === 0 || adding}
            >
              <ShoppingCart size={18} />
              {adding ? 'Adding...' : product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>

            {/* Guarantees */}
            <div className="detail-guarantees">
              <div className="guarantee"><Truck size={16} className="guarantee-icon" /><span>Free shipping on orders over $50</span></div>
              <div className="guarantee"><Shield size={16} className="guarantee-icon" /><span>30-day hassle-free returns</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
