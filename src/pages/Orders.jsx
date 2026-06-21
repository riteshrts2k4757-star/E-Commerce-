import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ArrowRight, ShoppingBag } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import './Orders.css'

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: 'warning', icon: '🕐' },
  processing: { label: 'Processing', color: 'info',    icon: '⚙️' },
  shipped:    { label: 'Shipped',    color: 'cyan',    icon: '🚚' },
  delivered:  { label: 'Delivered',  color: 'success', icon: '✅' },
  cancelled:  { label: 'Cancelled',  color: 'error',   icon: '❌' },
}

export default function Orders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrders() {
      const { data } = await supabase
        .from('orders')
        .select('*, order_items(count)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      setOrders(data || [])
      setLoading(false)
    }
    fetchOrders()
  }, [user.id])

  if (loading) return <div className="loading-screen" style={{minHeight:'80vh'}}><div className="spinner" /></div>

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="page-header">
          <h1><Package size={28} style={{verticalAlign:'middle', marginRight:'0.5rem', color:'var(--accent-violet-light)'}} />My Orders</h1>
          <p>{orders.length} order{orders.length !== 1 ? 's' : ''} total</p>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state" style={{minHeight:'50vh'}}>
            <div className="empty-state-icon">📦</div>
            <h3>No orders yet</h3>
            <p>When you place an order, it will appear here.</p>
            <Link to="/products" className="btn btn-primary btn-lg">
              <ShoppingBag size={16} /> Start Shopping
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => {
              const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
              return (
                <div key={order.id} className="order-card">
                  <div className="order-card-header">
                    <div className="order-id-section">
                      <span className="order-label">Order</span>
                      <span className="order-id">#{order.id.slice(0, 8).toUpperCase()}</span>
                    </div>
                    <span className={`badge badge-${status.color}`}>
                      {status.icon} {status.label}
                    </span>
                  </div>

                  <div className="order-card-body">
                    <div className="order-meta">
                      <div className="order-meta-item">
                        <span className="meta-label">Date</span>
                        <span className="meta-value">{new Date(order.created_at).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' })}</span>
                      </div>
                      <div className="order-meta-item">
                        <span className="meta-label">Items</span>
                        <span className="meta-value">{order.order_items?.[0]?.count || '—'} items</span>
                      </div>
                      <div className="order-meta-item">
                        <span className="meta-label">Total</span>
                        <span className="meta-value order-total">${parseFloat(order.total_amount).toFixed(2)}</span>
                      </div>
                      <div className="order-meta-item">
                        <span className="meta-label">Ship To</span>
                        <span className="meta-value">{order.shipping_city}, {order.shipping_state}</span>
                      </div>
                    </div>
                  </div>

                  <div className="order-card-footer">
                    <Link to={`/orders/${order.id}`} className="btn btn-secondary btn-sm">
                      View Details <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
