import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'
import { ChevronDown } from 'lucide-react'

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: 'warning' },
  processing: { label: 'Processing', color: 'info' },
  shipped:    { label: 'Shipped',    color: 'cyan' },
  delivered:  { label: 'Delivered',  color: 'success' },
  cancelled:  { label: 'Cancelled',  color: 'error' },
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => { fetchOrders() }, [filter])

  async function fetchOrders() {
    setLoading(true)
    let query = supabase
      .from('orders')
      .select('*, order_items(count)')
      .order('created_at', { ascending: false })
    if (filter !== 'all') query = query.eq('status', filter)
    const { data } = await query
    setOrders(data || [])
    setLoading(false)
  }

  async function updateStatus(orderId, status) {
    const { error } = await supabase.from('orders').update({ status, updated_at: new Date().toISOString() }).eq('id', orderId)
    if (error) { toast.error('Failed to update status'); return }
    toast.success('Order status updated!')
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o))
  }

  return (
    <div>
      <div className="page-header">
        <h1>Orders</h1>
        <p>Manage and track all customer orders</p>
      </div>

      {/* Status Filter */}
      <div className="flex gap-sm" style={{marginBottom:'var(--space-lg)', flexWrap:'wrap'}}>
        {['all', ...STATUSES].map(s => (
          <button
            key={s}
            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? 'All Orders' : STATUS_CONFIG[s].label}
          </button>
        ))}
      </div>

      <div className="glass-card" style={{overflowX:'auto'}}>
        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No orders found</h3>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => {
                const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
                return (
                  <tr key={order.id}>
                    <td>
                      <code style={{fontSize:'0.8rem', color:'var(--text-muted)'}}>#{order.id.slice(0,8).toUpperCase()}</code>
                    </td>
                    <td>
                      <p style={{fontWeight:600, fontSize:'0.875rem'}}>{order.shipping_name || '—'}</p>
                      <p style={{fontSize:'0.75rem', color:'var(--text-muted)'}}>{order.shipping_email}</p>
                    </td>
                    <td style={{color:'var(--text-muted)', fontSize:'0.85rem'}}>
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td style={{color:'var(--text-secondary)'}}>{order.order_items?.[0]?.count || 0} items</td>
                    <td style={{fontWeight:700, color:'var(--accent-violet-light)'}}>
                      ${parseFloat(order.total_amount).toFixed(2)}
                    </td>
                    <td><span className={`badge badge-${statusCfg.color}`}>{statusCfg.label}</span></td>
                    <td>
                      <div style={{position:'relative', display:'inline-block'}}>
                        <ChevronDown size={12} style={{position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', color:'var(--text-muted)'}} />
                        <select
                          className="form-input"
                          style={{paddingRight:'1.75rem', fontSize:'0.8125rem', minWidth:130}}
                          value={order.status}
                          onChange={e => updateStatus(order.id, e.target.value)}
                        >
                          {STATUSES.map(s => (
                            <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
