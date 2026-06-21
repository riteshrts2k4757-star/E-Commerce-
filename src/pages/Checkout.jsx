import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, MapPin, ArrowRight, CheckCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import './Checkout.css'

export default function Checkout() {
  const { user } = useAuth()
  const { items, subtotal, clearCart } = useCart()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', email: user?.email || '', phone: '',
    address: '', city: '', state: '', zip: '', notes: ''
  })

  const shipping = subtotal >= 50 ? 0 : 9.99
  const tax = subtotal * 0.08
  const total = subtotal + shipping + tax

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (items.length === 0) { toast.error('Your cart is empty'); return }
    if (!form.name || !form.address || !form.city || !form.state || !form.zip) {
      toast.error('Please fill all required fields')
      return
    }

    setLoading(true)
    try {
      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          status: 'pending',
          total_amount: total,
          shipping_name: form.name,
          shipping_email: form.email,
          shipping_phone: form.phone,
          shipping_address: form.address,
          shipping_city: form.city,
          shipping_state: form.state,
          shipping_zip: form.zip,
          notes: form.notes
        })
        .select()
        .single()

      if (orderError) throw orderError

      // Create order items
      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.product?.name,
        quantity: item.quantity,
        unit_price: item.product?.price,
        image_url: item.product?.image_url
      }))

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
      if (itemsError) throw itemsError

      await clearCart()
      toast.success('Order placed successfully! 🎉')
      navigate(`/orders/${order.id}`)
    } catch (err) {
      console.error(err)
      toast.error('Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1>Checkout</h1>
          <p>Complete your purchase</p>
        </div>

        <form onSubmit={handleSubmit} className="checkout-layout">
          {/* Shipping Form */}
          <div className="checkout-form-section">
            <div className="form-section-header">
              <MapPin size={20} className="section-icon" />
              <h2>Shipping Information</h2>
            </div>

            <div className="checkout-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="name">Full Name *</label>
                <input id="name" name="name" type="text" className="form-input" placeholder="John Doe" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email *</label>
                <input id="email" name="email" type="email" className="form-input" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="phone">Phone</label>
              <input id="phone" name="phone" type="tel" className="form-input" placeholder="+1 (555) 000-0000" value={form.phone} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="address">Street Address *</label>
              <input id="address" name="address" type="text" className="form-input" placeholder="123 Main Street" value={form.address} onChange={handleChange} required />
            </div>

            <div className="checkout-grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="city">City *</label>
                <input id="city" name="city" type="text" className="form-input" placeholder="New York" value={form.city} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="state">State *</label>
                <input id="state" name="state" type="text" className="form-input" placeholder="NY" value={form.state} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="zip">ZIP Code *</label>
                <input id="zip" name="zip" type="text" className="form-input" placeholder="10001" value={form.zip} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="notes">Order Notes (optional)</label>
              <textarea id="notes" name="notes" className="form-input" placeholder="Special delivery instructions..." value={form.notes} onChange={handleChange} rows={3} />
            </div>

            {/* Payment Placeholder */}
            <div className="form-section-header" style={{marginTop:'var(--space-lg)'}}>
              <CreditCard size={20} className="section-icon" />
              <h2>Payment</h2>
            </div>
            <div className="payment-placeholder">
              <CheckCircle size={20} style={{color:'var(--success)'}} />
              <div>
                <p className="payment-demo-title">Demo Mode</p>
                <p className="payment-demo-desc">Payment integration ready. Orders are created directly for demonstration.</p>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="checkout-summary">
            <h3 className="summary-title">Order Summary</h3>

            <div className="checkout-items">
              {items.map(item => (
                <div key={item.id} className="checkout-item">
                  <img src={item.product?.image_url} alt={item.product?.name} className="checkout-item-img" />
                  <div className="checkout-item-info">
                    <p className="checkout-item-name">{item.product?.name}</p>
                    <p className="checkout-item-qty">Qty: {item.quantity}</p>
                  </div>
                  <span className="checkout-item-price">${(item.product?.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="summary-rows" style={{marginTop:'var(--space-md)'}}>
              <div className="summary-row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
              <div className="summary-row">
                <span>Shipping</span>
                <span style={{color: shipping === 0 ? 'var(--success)' : ''}}>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="summary-row"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
              <div className="summary-divider" />
              <div className="summary-row summary-total"><span>Total</span><span>${total.toFixed(2)}</span></div>
            </div>

            <button id="place-order-btn" type="submit" className="btn btn-primary btn-lg" style={{width:'100%', justifyContent:'center', marginTop:'var(--space-md)'}} disabled={loading}>
              {loading ? 'Placing Order...' : `Place Order — $${total.toFixed(2)}`}
              {!loading && <ArrowRight size={16} />}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
