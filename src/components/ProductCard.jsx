import { Link } from 'react-router-dom'
import { ShoppingCart, Star, Eye } from 'lucide-react'
import { useCart } from '../context/CartContext'
import './ProductCard.css'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : null

  return (
    <div className="product-card">
      {/* Image */}
      <div className="product-img-wrap">
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1560472355-536de3962603?w=600'}
          alt={product.name}
          className="product-img"
          loading="lazy"
        />
        {/* Badges */}
        <div className="product-badges">
          {product.is_featured && <span className="badge badge-violet">Featured</span>}
          {discount && <span className="badge badge-error">-{discount}%</span>}
          {product.stock === 0 && <span className="badge badge-warning">Out of Stock</span>}
        </div>
        {/* Hover Actions */}
        <div className="product-actions">
          <Link
            to={`/products/${product.id}`}
            className="product-action-btn"
            aria-label="View product"
            onClick={e => e.stopPropagation()}
          >
            <Eye size={16} />
          </Link>
        </div>
      </div>

      {/* Info */}
      <div className="product-info">
        <div className="product-category">{product.category?.name || 'Uncategorized'}</div>
        <Link to={`/products/${product.id}`} className="product-name">{product.name}</Link>
        <p className="product-desc">{product.description}</p>

        <div className="product-rating">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={12} className={i < 4 ? 'star-filled' : 'star-empty'} fill={i < 4 ? 'currentColor' : 'none'} />
          ))}
          <span className="rating-count">(42)</span>
        </div>

        <div className="product-footer">
          <div className="product-price-group">
            <span className="product-price">${product.price.toFixed(2)}</span>
            {product.original_price && (
              <span className="product-original-price">${product.original_price.toFixed(2)}</span>
            )}
          </div>
          <button
            className="add-to-cart-btn"
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            aria-label="Add to cart"
          >
            <ShoppingCart size={15} />
            {product.stock > 0 ? 'Add' : 'Sold Out'}
          </button>
        </div>
      </div>
    </div>
  )
}
