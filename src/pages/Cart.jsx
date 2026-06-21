import { Link } from 'react-router-dom'
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react'
import { useCart } from '../context/CartContext'
import './Cart.css'

export default function Cart() {
  const { items, loading, itemCount, subtotal, updateQuantity, removeFromCart } = useCart()
  const shipping = subtotal >= 50 ? 0 : 9.99
  const tax = subtotal * 0.08
  const total = subtotal + shipping + tax

  if (loading) return <div className="loading-screen" style={{minHeight:'80vh'}}><div className="spinner" /></div>

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1><ShoppingBag size={28} style={{verticalAlign:'middle', marginRight:'0.5rem', color:'var(--accent-violet-light)'}} />Shopping Cart</h1>
          <p>{itemCount} item{itemCount !== 1 ? 's' : ''} in your cart</p>
        </div>

        {items.length === 0 ? (
          <div className="empty-state" style={{minHeight:'50vh'}}>
            <div className="empty-state-icon">🛒</div>
            <h3>Your cart is empty</h3>
            <p>Looks like you haven't added anything yet. Start shopping!</p>
            <Link to="/products" className="btn btn-primary btn-lg">
              <ArrowLeft size={16} /> Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Items */}
            <div className="cart-items-section">
              {items.map(item => (
                <div key={item.id} className="cart-row">
                  <img src={item.product?.image_url || ''} alt={item.product?.name} className="cart-row-img" />
                  <div className="cart-row-info">
                    <Link to={`/products/${item.product_id}`} className="cart-row-name">
                      {item.product?.name}
                    </Link>
                    <p className="cart-row-price">${item.product?.price?.toFixed(2)} each</p>
                    <div style={{display:'flex', alignItems:'center', gap:'1rem', marginTop:'0.5rem'}}>
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus size={13} /></button>
                        <span className="qty-value">{item.quantity}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={13} /></button>
                      </div>
                      <button className="btn btn-danger btn-sm" onClick={() => removeFromCart(item.id)}>
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>
                  <div className="cart-row-subtotal">
                    ${(item.product?.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}

              <Link to="/products" className="btn btn-ghost" style={{alignSelf:'flex-start'}}>
                <ArrowLeft size={15} /> Continue Shopping
              </Link>
            </div>

            {/* Summary */}
            <div className="cart-summary">
              <h3 className="summary-title">Order Summary</h3>

              <div className="summary-rows">
                <div className="summary-row">
                  <span>Subtotal ({itemCount} items)</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-success' : ''}>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                </div>
                {shipping > 0 && (
                  <p className="free-shipping-note">Add ${(50 - subtotal).toFixed(2)} more for free shipping!</p>
                )}
                <div className="summary-row">
                  <span>Tax (8%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="summary-divider" />
                <div className="summary-row summary-total">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <Link to="/checkout" className="btn btn-primary btn-lg" style={{width:'100%', justifyContent:'center'}}>
                Proceed to Checkout <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
