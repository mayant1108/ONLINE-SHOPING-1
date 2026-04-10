import { useEffect, useState } from 'react'
import axios from 'axios'
import { FaClipboardCheck, FaClock, FaSearch, FaShippingFast } from 'react-icons/fa'
import { useToast } from '../context/ToastContext'
import {
  API_BASE_URL,
  formatCurrency,
  formatDate,
  getApiErrorMessage,
  getAuthConfig
} from '../lib/adminApi'

function Orders() {
  const [orders, setOrders] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const { showToast } = useToast()

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/orders`, getAuthConfig())
      setOrders(response.data || [])
    } catch (error) {
      console.error('Error fetching orders:', error)
      showToast({
        title: 'Unable to load orders',
        message: getApiErrorMessage(error, 'Please refresh the order board and try again.'),
        type: 'error'
      })
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id, status, customerName) => {
    try {
      await axios.put(`${API_BASE_URL}/orders/${id}/status`, { status }, getAuthConfig())
      await fetchOrders()
      showToast({
        title: 'Order updated successfully',
        message: `${customerName || 'Customer'} order is now marked as ${status}.`,
        type: 'success'
      })
    } catch (error) {
      showToast({
        title: 'Unable to update order',
        message: getApiErrorMessage(error, 'Please try updating the order status again.'),
        type: 'error'
      })
    }
  }

  const filteredOrders = orders.filter(order => {
    const searchableText = `${order._id || ''} ${order.user?.name || ''} ${
      order.status || ''
    }`.toLowerCase()

    return searchableText.includes(searchTerm.toLowerCase())
  })

  const pendingCount = orders.filter(order =>
    ['pending', 'processing'].includes(order.status)
  ).length
  const deliveredCount = orders.filter(order => order.status === 'delivered').length
  const revenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Order operations</p>
          <h1 className="page-title">Shipment control room</h1>
          <p className="page-copy">
            Review every order, update delivery status, and keep the fulfillment pipeline tidy.
          </p>
        </div>
        <div className="page-header-pill">
          <span className="status-dot status-dot-live" />
          <span>Real-time order view</span>
        </div>
      </div>

      <div className="toolbar-grid">
        <div className="metric-strip">
          <article className="mini-metric-card">
            <div className="mini-metric-icon soft-blue">
              <FaClipboardCheck />
            </div>
            <div>
              <p className="mini-metric-label">All Orders</p>
              <h2>{orders.length}</h2>
            </div>
          </article>

          <article className="mini-metric-card">
            <div className="mini-metric-icon soft-amber">
              <FaClock />
            </div>
            <div>
              <p className="mini-metric-label">Pending</p>
              <h2>{pendingCount}</h2>
            </div>
          </article>

          <article className="mini-metric-card">
            <div className="mini-metric-icon soft-green">
              <FaShippingFast />
            </div>
            <div>
              <p className="mini-metric-label">Delivered</p>
              <h2>{deliveredCount}</h2>
            </div>
          </article>

          <article className="mini-metric-card">
            <div className="mini-metric-icon soft-rose">
              <FaClipboardCheck />
            </div>
            <div>
              <p className="mini-metric-label">Order Value</p>
              <h2>{formatCurrency(revenue)}</h2>
            </div>
          </article>
        </div>

        <label className="search-field">
          <FaSearch />
          <input
            type="search"
            placeholder="Search by order id, customer name, or status..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </label>
      </div>

      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Fulfillment board</p>
            <h2>Order queue</h2>
          </div>
          <p className="panel-meta">{loading ? 'Loading orders...' : `${filteredOrders.length} matching orders`}</p>
        </div>

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Placed</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length ? (
                filteredOrders.map(order => (
                  <tr key={order._id}>
                    <td>
                      <div>
                        <p className="table-title">#{order._id.slice(-6).toUpperCase()}</p>
                        <p className="table-subtitle">{order.paymentMethod || 'Standard payment'}</p>
                      </div>
                    </td>
                    <td>
                      <p className="table-strong">{order.user?.name || 'Guest checkout'}</p>
                      <p className="table-subtitle">{order.user?.email || 'Email unavailable'}</p>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{order.items?.length || 0} items</span>
                    </td>
                    <td>
                      <p className="table-strong">{formatCurrency(order.totalAmount)}</p>
                    </td>
                    <td>
                      <select
                        className="status-select"
                        value={order.status}
                        onChange={(event) =>
                          updateStatus(order._id, event.target.value, order.user?.name)
                        }
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <p className="table-muted">{formatDate(order.createdAt)}</p>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="empty-state table-empty-state">
                      <p>
                        {loading
                          ? 'Fetching orders from the backend...'
                          : 'No orders matched your search yet.'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}

export default Orders
