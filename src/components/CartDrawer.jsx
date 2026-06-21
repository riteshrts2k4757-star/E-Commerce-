import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './CartDrawer.css'

export default function CartDrawer({ onClose }) {
  const { items, loading, itemCount, subtotal, updateQuantity, removeFromCart } = useCart()

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="cart-drawer">
        {/* Header */}
        <div className="drawer-header">
          <div className="flex items-center gap-sm">
            <ShoppingBag size={20} className="icon-violet" />
            <h2 className="drawer-title">Cart</h2>
            {itemCount > 0 && <span className="badge badge-violet">{itemCount}</span>}
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="drawer-body">
          {loading ? (
            <div className="loading-screen">
              <div className="spinner" />
              <p>Loading cart...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🛒</div>
              <h3>Your cart is empty</h3>
              <p>Add some products and they'll appear here.</p>
              <button className="btn btn-primary" onClick={onClose}>Continue Shopping</button>
            </div>
          ) : (
            <div className="cart-items-list">
              {items.map(item => (
                <div key={item.id} className="cart-item">
                  <img
                    src={item.product?.image_url || 'https://via.placeholder.com/80'}
                    alt={item.product?.name}
                    className="cart-item-img"
                  />
                  <div className="cart-item-info">
                    <p className="cart-item-name">{item.product?.name}</p>
                    <p className="cart-item-price">${item.product?.price?.toFixed(2)}</p>
                    <div className="qty-controls">
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="cart-item-right">
                    <p className="cart-item-total">${(item.product?.price * item.quantity).toFixed(2)}</p>
                    <button
                      className="remove-btn"
                      onClick={() => removeFromCart(item.id)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="subtotal-row">
              <span className="subtotal-label">Subtotal</span>
              <span className="subtotal-value">${subtotal.toFixed(2)}</span>
            </div>
            <p className="tax-note">Shipping & taxes calculated at checkout</p>
            <Link to="/checkout" className="btn btn-primary btn-lg" style={{width:'100%'}} onClick={onClose}>
              Checkout <ArrowRight size={16} />
            </Link>
            <Link to="/cart" className="btn btn-secondary" style={{width:'100%', textAlign:'center'}} onClick={onClose}>
              View Full Cart
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
