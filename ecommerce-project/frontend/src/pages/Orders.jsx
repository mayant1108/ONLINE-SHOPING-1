import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../context/lib/api'
import { getApiErrorMessage } from '../context/lib/apiError'
import { formatDate, formatPrice } from '../utils/formatters'

function Orders() {
  const { user, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        fetchOrders()
      } else {
        setLoading(false)
      }
    }
  }, [user, authLoading])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/orders/my-orders', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      })

      setOrders(Array.isArray(response.data) ? response.data : [])
    } catch (fetchError) {
      setError(getApiErrorMessage(fetchError, 'Unable to load your orders.'))
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return <div className="section-status">Loading your orders...</div>
  }

  if (!user) {
    return (
      <div className="empty-state">
        <h2>Please log in to view orders</h2>
        <p>Your order history appears here after you sign in and place an order.</p>
        <Link to="/login" className="btn-primary">
          Go to Login
        </Link>
      </div>
    )
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h1>My Orders</h1>
          <p>Track recently placed orders and review item-level details.</p>
        </div>
      </section>

      {error && <div className="section-status">{error}</div>}
      {!error && orders.length === 0 && (
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>Once you complete checkout, your order history will appear here.</p>
          <Link to="/products" className="btn-primary">
            Browse Products
          </Link>
        </div>
      )}

      {!error && orders.length > 0 && (
        <div className="orders-stack">
          {orders.map((order) => (
            <article key={order._id} className="order-card">
              <div className="order-top">
                <div>
                  <h3>Order #{order._id.slice(-6).toUpperCase()}</h3>
                  <p className="order-meta">Placed on {formatDate(order.createdAt)}</p>
                </div>
                <span className={`status-chip ${String(order.status).toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <div className="order-items">
                {order.items.map((item) => (
                  <div key={`${order._id}-${item.product?._id ?? item.name}`} className="order-item">
                    <strong>{item.name}</strong>
                    <p className="muted-text">Quantity: {item.quantity}</p>
                    <p className="muted-text">Price: {formatPrice(item.price)}</p>
                  </div>
                ))}
              </div>

              <div className="summary-line total">
                <span>Total paid</span>
                <strong>{formatPrice(order.totalAmount)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders
