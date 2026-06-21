import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, User, LogOut, Settings, Package, Menu, X, Zap, ChevronDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import CartDrawer from './CartDrawer'
import './Navbar.css'

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => { setMenuOpen(false); setDropdownOpen(false) }, [location.pathname])

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Shop' },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
    ...(user ? [{ to: '/orders', label: 'Orders' }] : []),
  ]

  return (
    <>
      <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="container navbar-inner">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <div className="logo-icon"><Zap size={18} /></div>
            <span className="logo-text">NexStore</span>
          </Link>

          {/* Desktop Nav Links */}
          <ul className="navbar-links">
            {navLinks.map(link => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`nav-link ${location.pathname === link.to || (link.to !== '/' && location.pathname.startsWith(link.to)) ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right Actions */}
          <div className="navbar-actions">
            {/* Cart Button */}
            <button
              id="cart-btn"
              className="cart-btn"
              onClick={() => user ? setDrawerOpen(true) : navigate('/login')}
              aria-label="Open cart"
            >
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="cart-badge">{itemCount > 99 ? '99+' : itemCount}</span>
              )}
            </button>

            {/* User Menu */}
            {user ? (
              <div className="user-dropdown" ref={dropdownRef}>
                <button
                  id="user-menu-btn"
                  className="user-btn"
                  onClick={() => setDropdownOpen(o => !o)}
                >
                  <div className="avatar">
                    {profile?.full_name ? profile.full_name[0].toUpperCase() : user.email[0].toUpperCase()}
                  </div>
                  <span className="user-name">{profile?.full_name || 'Account'}</span>
                  <ChevronDown size={14} className={`chevron ${dropdownOpen ? 'rotated' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="dropdown-menu">
                    <div className="dropdown-header">
                      <p className="dropdown-email">{user.email}</p>
                      {isAdmin && <span className="badge badge-violet">Admin</span>}
                    </div>
                    <div className="dropdown-divider" />
                    <Link to="/orders" className="dropdown-item">
                      <Package size={15} /> My Orders
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item">
                        <Settings size={15} /> Admin Panel
                      </Link>
                    )}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item dropdown-item-danger" onClick={handleSignOut}>
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                <User size={15} /> Sign In
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="mobile-menu-btn"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="mobile-menu">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} className="mobile-nav-link">{link.label}</Link>
            ))}
            {!user && <Link to="/login" className="btn btn-primary" style={{margin:'0.5rem 1rem'}}>Sign In</Link>}
          </div>
        )}
      </nav>

      {/* Cart Drawer */}
      {drawerOpen && <CartDrawer onClose={() => setDrawerOpen(false)} />}
    </>
  )
}
