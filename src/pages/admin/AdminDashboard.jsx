import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ShoppingBag, Users, DollarSign, TrendingUp, ArrowRight, Clock } from 'lucide-react'
import { supabase } from '../../lib/supabase'

const STATUS_CONFIG = {
  pending:    { label: 'Pending',    color: 'warning' },
  processing: { label: 'Processing', color: 'info' },
  shipped:    { label: 'Shipped',    color: 'cyan' },
  delivered:  { label: 'Delivered',  color: 'success' },
  cancelled:  { label: 'Cancelled',  color: 'error' },
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({ revenue: 0, orders: 0, products: 0, users: 0 })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const [
        { data: orders },
        { count: productCount },
        { count: userCount },
      ] = await Promise.all([
        supabase.from('orders').select('total_amount, status, created_at, shipping_name, id').order('created_at', { ascending: false }).limit(5),
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
      ])

      const { data: allOrders } = await supabase.from('orders').select('total_amount')
      const revenue = allOrders?.reduce((sum, o) => sum + parseFloat(o.total_amount), 0) || 0
      const orderCount = allOrders?.length || 0

      setStats({ revenue, orders: orderCount, products: productCount || 0, users: userCount || 0 })
      setRecentOrders(orders || [])
      setLoading(false)
    }
    fetchData()
  }, [])

  const statCards = [
    { label: 'Total Revenue',  value: `$${stats.revenue.toFixed(2)}`, icon: DollarSign, color: 'violet',  link: '/admin/orders' },
    { label: 'Total Orders',   value: stats.orders,                    icon: ShoppingBag, color: 'cyan',   link: '/admin/orders' },
    { label: 'Products',       value: stats.products,                  icon: Package,     color: 'success', link: '/admin/products' },
    { label: 'Customers',      value: stats.users,                     icon: Users,       color: 'warning', link: '/admin/users' },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome to your store admin panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid-4" style={{marginBottom:'var(--space-xl)'}}>
        {statCards.map((s, i) => (
          <Link key={i} to={s.link} style={{textDecoration:'none'}}>
            <div className="stat-card">
              <div className={`stat-icon stat-icon-${s.color}`}>
                <s.icon size={22} />
              </div>
              <div>
                <p className="stat-label">{s.label}</p>
                <p className="stat-value">
                  {loading ? '...' : s.value}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="glass-card" style={{padding:'var(--space-lg)'}}>
        <div className="flex justify-between items-center" style={{marginBottom:'var(--space-md)'}}>
          <h2 style={{fontSize:'1.1rem', fontWeight:700, display:'flex', alignItems:'center', gap:'0.5rem'}}>
            <Clock size={18} style={{color:'var(--accent-violet-light)'}} /> Recent Orders
          </h2>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            View All <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="loading-screen"><div className="spinner" /></div>
        ) : recentOrders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No orders yet</h3>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(order => {
                const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
                return (
                  <tr key={order.id}>
                    <td><code style={{fontSize:'0.8rem', color:'var(--text-muted)'}}>#{order.id.slice(0,8).toUpperCase()}</code></td>
                    <td style={{fontWeight:600}}>{order.shipping_name || '—'}</td>
                    <td style={{color:'var(--text-muted)', fontSize:'0.85rem'}}>{new Date(order.created_at).toLocaleDateString()}</td>
                    <td><span className={`badge badge-${statusCfg.color}`}>{statusCfg.label}</span></td>
                    <td style={{fontWeight:700, color:'var(--accent-violet-light)'}}>${parseFloat(order.total_amount).toFixed(2)}</td>
                    <td>
                      <Link to="/admin/orders" className="btn btn-ghost btn-sm">
                        <TrendingUp size={13} />
                      </Link>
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
