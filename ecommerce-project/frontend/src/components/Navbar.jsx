import { Link, NavLink } from 'react-router-dom'
import { FaShoppingCart, FaUser, FaSignOutAlt } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const navLinkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`

function Navbar() {
  const { user, logout, loading } = useAuth()
  const { totalItems } = useCart()
  const firstName = user?.name?.split(' ')[0] || 'Account'

  return (
    <header className="site-header">
      <nav className="navbar">
        <Link to="/" className="navbar-logo">
          <span className="brand-mark">SK</span>
          <span className="brand-copy">
            <strong>ShopKart</strong>
            <span>Modern picks for everyday living</span>
          </span>
        </Link>

        <div className="navbar-links">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Products
          </NavLink>
          <NavLink to="/orders" className={navLinkClass}>
            Orders
          </NavLink>
        </div>

        <div className="navbar-actions">
          <NavLink to="/cart" className="cart-icon" aria-label="Shopping cart">
            <FaShoppingCart size={18} />
            {totalItems > 0 && <span className="cart-count">{totalItems}</span>}
          </NavLink>

          {loading ? (
            <span className="user-chip">Checking account...</span>
          ) : user ? (
            <>
              <NavLink to="/profile" className="user-chip">
                <FaUser />
                <span>{firstName}</span>
              </NavLink>
              <button type="button" onClick={logout} className="btn-logout">
                <FaSignOutAlt />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/signup" className="nav-pill primary">
                Sign Up
              </NavLink>
              <NavLink to="/login" className="nav-pill">
                Login
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
