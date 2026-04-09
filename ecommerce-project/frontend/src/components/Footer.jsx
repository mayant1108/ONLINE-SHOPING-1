import { Link } from 'react-router-dom'

function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-column">
            <div className="navbar-logo">
              <span className="brand-mark">SK</span>
              <span className="brand-copy">
                <strong>ShopKart</strong>
                <span>Editorial shopping for daily life</span>
              </span>
            </div>
            <p className="muted-text">
              Discover sharper product curation, a smoother checkout flow, and a storefront that feels more intentional end to end.
            </p>
          </div>

          <div className="footer-column">
            <span className="footer-title">Explore</span>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/products">Products</Link>
              <Link to="/cart">Cart</Link>
              <Link to="/orders">Orders</Link>
            </div>
          </div>

          <div className="footer-column">
            <span className="footer-title">Account</span>
            <div className="footer-links">
              <Link to="/signup">Create account</Link>
              <Link to="/login">Login</Link>
              <Link to="/profile">Profile</Link>
            </div>
          </div>
        </div>

        <div className="footer-note">
          <p>&copy; {year} ShopKart. Built for a smoother local ecommerce demo experience.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
