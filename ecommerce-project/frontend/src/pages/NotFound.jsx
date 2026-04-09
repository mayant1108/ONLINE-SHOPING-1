import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="empty-state">
      <h2>Page not found</h2>
      <p>The page you requested is not available. You can head back to the storefront.</p>
      <Link to="/" className="btn-primary">
        Return Home
      </Link>
    </div>
  )
}

export default NotFound
