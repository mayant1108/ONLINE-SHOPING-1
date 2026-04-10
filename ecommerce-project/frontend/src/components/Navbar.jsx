import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { FaBars, FaShoppingCart, FaSignOutAlt, FaTimes, FaUser } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const location = useLocation()
  const { user, logout, loading } = useAuth()
  const { totalItems } = useCart()
  const firstName = user?.name?.split(' ')[0] || 'Account'

  useEffect(() => {
    setIsMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 760) {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  const handleLogout = () => {
    closeMenu()
    logout()
  }

  return (
    <header className="site-header">
      <nav className="navbar">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="brand-mark">SK</span>
          <span className="brand-copy">
            <strong>ShopKart</strong>
            <span>Modern picks for everyday living</span>
          </span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-controls="primary-navigation"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? <FaTimes size={18} /> : <FaBars size={18} />}
          <span>Menu</span>
        </button>

        <div className={`navbar-panel${isMenuOpen ? ' open' : ''}`} id="primary-navigation">
          <div className="navbar-links">
            <NavLink to="/" end className={navLinkClass} onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink to="/products" className={navLinkClass} onClick={closeMenu}>
              Products
            </NavLink>
            <NavLink to="/orders" className={navLinkClass} onClick={closeMenu}>
              Orders
            </NavLink>
          </div>

          <div className="navbar-actions">
            <NavLink to="/cart" className="cart-icon" aria-label="Shopping cart" onClick={closeMenu}>
              <FaShoppingCart size={18} />
              <span className="cart-label">Cart</span>
              {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
            </NavLink>

            {loading ? (
              <span className="user-chip">Checking account...</span>
            ) : user ? (
              <>
                <NavLink to="/profile" className="user-chip" onClick={closeMenu}>
                  <FaUser />
                  <span>{firstName}</span>
                </NavLink>
                <button type="button" onClick={handleLogout} className="btn-logout">
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <NavLink to="/signup" className="nav-pill primary" onClick={closeMenu}>
                  Sign Up
                </NavLink>
                <NavLink to="/login" className="nav-pill" onClick={closeMenu}>
                  Login
                </NavLink>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
