import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Package } from 'lucide-react'
import { supabase } from '../lib/supabase'
import './OrderDetail.css'

const STATUSES = ['pending', 'processing', 'shipped', 'delivered']

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: 'warning', desc: 'Order received and awaiting processing' },
  processing: { label: 'Processing', color: 'info',    desc: 'Your order is being prepared' },
  shipped:    { label: 'Shipped',    color: 'cyan',    desc: 'Your order is on its way' },
  delivered:  { label: 'Delivered',  color: 'success', desc: 'Order delivered successfully' },
  cancelled:  { label: 'Cancelled',  color: 'error',   desc: 'This order was cancelled' },
}

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrder() {
      const [{ data: ord }, { data: itm }] = await Promise.all([
        supabase.from('orders').select('*').eq('id', id).single(),
        supabase.from('order_items').select('*').eq('order_id', id)
      ])
      setOrder(ord)
      setItems(itm || [])
      setLoading(false)
    }
    fetchOrder()
  }, [id])

  if (loading) return <div className="loading-screen" style={{minHeight:'80vh'}}><div className="spinner" /></div>
  if (!order) return (
    <div className="page-wrapper container empty-state">
      <div className="empty-state-icon">😕</div>
      <h3>Order not found</h3>
      <Link to="/orders" className="btn btn-primary">My Orders</Link>
    </div>
  )

  const statusCfg = STATUS_CONFIG[order.status]
  const currentIdx = STATUSES.indexOf(order.status)

  const subtotal = items.reduce((sum, item) => sum + parseFloat(item.unit_price) * item.quantity, 0)
  const shipping = subtotal >= 50 ? 0 : 9.99
  const tax = subtotal * 0.08

  return (
    <div className="page-wrapper">
      <div className="container">
        <Link to="/orders" className="btn btn-ghost btn-sm" style={{marginBottom:'1.5rem'}}>
          <ArrowLeft size={16} /> Back to Orders
        </Link>

        <div className="order-detail-header">
          <div>
            <h1 className="page-header" style={{marginBottom:0}}>
              <span className="page-header">Order #{order.id.slice(0, 8).toUpperCase()}</span>
            </h1>
            <p style={{color:'var(--text-muted)', fontSize:'0.875rem'}}>
              Placed on {new Date(order.created_at).toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
            </p>
          </div>
          <span className={`badge badge-${statusCfg.color}`} style={{fontSize:'0.875rem', padding:'0.4rem 1rem'}}>
            {statusCfg.label}
          </span>
        </div>

        {/* Status Timeline */}
        {order.status !== 'cancelled' && (
          <div className="status-timeline">
            {STATUSES.map((s, i) => {
              const done = i <= currentIdx
              const active = i === currentIdx
              return (
                <div key={s} className="timeline-step">
                  <div className={`timeline-dot ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                    {done && i < currentIdx && '✓'}
                  </div>
                  {i < STATUSES.length - 1 && (
                    <div className={`timeline-line ${i < currentIdx ? 'done' : ''}`} />
                  )}
                  <div className="timeline-label">
                    <span className={`tl-step ${active ? 'tl-step-active' : done ? 'tl-step-done' : ''}`}>
                      {STATUS_CONFIG[s].label}
                    </span>
                    {active && <span className="tl-desc">{STATUS_CONFIG[s].desc}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <div className="order-detail-layout">
          {/* Items */}
          <div className="order-items-section">
            <div className="section-card">
              <h3 className="section-card-title"><Package size={18} /> Order Items</h3>
              <div className="order-items-list">
                {items.map(item => (
                  <div key={item.id} className="order-item-row">
                    <img src={item.image_url || ''} alt={item.product_name} className="order-item-img" />
                    <div className="order-item-info">
                      <p className="order-item-name">{item.product_name}</p>
                      <p className="order-item-qty">Qty: {item.quantity} × ${parseFloat(item.unit_price).toFixed(2)}</p>
                    </div>
                    <span className="order-item-total">${(item.quantity * item.unit_price).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="order-totals">
                <div className="totals-row"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="totals-row"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span></div>
                <div className="totals-row"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
                <div className="totals-row final"><span>Total Paid</span><span>${parseFloat(order.total_amount).toFixed(2)}</span></div>
              </div>
            </div>
          </div>

          {/* Shipping */}
          <div>
            <div className="section-card">
              <h3 className="section-card-title"><MapPin size={18} /> Shipping Address</h3>
              <div className="shipping-info">
                <p className="shipping-name">{order.shipping_name}</p>
                {order.shipping_email && <p>{order.shipping_email}</p>}
                {order.shipping_phone && <p>{order.shipping_phone}</p>}
                <p>{order.shipping_address}</p>
                <p>{order.shipping_city}, {order.shipping_state} {order.shipping_zip}</p>
              </div>
              {order.notes && (
                <div style={{marginTop:'1rem', padding:'0.75rem', background:'var(--bg-input)', borderRadius:'var(--radius-sm)'}}>
                  <p style={{fontSize:'0.75rem', color:'var(--text-muted)', marginBottom:'4px', fontWeight:600}}>NOTE</p>
                  <p style={{fontSize:'0.875rem', color:'var(--text-secondary)'}}>{order.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
