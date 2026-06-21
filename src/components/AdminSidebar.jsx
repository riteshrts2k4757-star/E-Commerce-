import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingBag, Users, Store, LogOut, ChevronRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './AdminSidebar.css'

const navItems = [
  { to: '/admin',          icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/products', icon: Package,          label: 'Products' },
  { to: '/admin/orders',   icon: ShoppingBag,      label: 'Orders' },
  { to: '/admin/users',    icon: Users,            label: 'Users' },
]

export default function AdminSidebar() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <aside className="admin-sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-icon"><Store size={18} /></div>
        <div>
          <p className="brand-name">NexStore</p>
          <p className="brand-label">Admin Panel</p>
        </div>
      </div>

      {/* Profile */}
      <div className="sidebar-profile">
        <div className="sidebar-avatar">
          {profile?.full_name ? profile.full_name[0].toUpperCase() : 'A'}
        </div>
        <div className="sidebar-user-info">
          <p className="sidebar-user-name">{profile?.full_name || 'Admin'}</p>
          <span className="badge badge-violet" style={{fontSize:'0.65rem'}}>Admin</span>
        </div>
      </div>

      <div className="sidebar-divider" />

      {/* Nav */}
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `sidebar-item ${isActive ? 'sidebar-item-active' : ''}`}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
            <ChevronRight size={14} className="sidebar-chevron" />
          </NavLink>
        ))}
      </nav>

      <div style={{flex: 1}} />

      {/* Footer */}
      <div className="sidebar-footer">
        <NavLink to="/" className="sidebar-item">
          <Store size={18} />
          <span>View Store</span>
        </NavLink>
        <button className="sidebar-item sidebar-signout" onClick={handleSignOut}>
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
