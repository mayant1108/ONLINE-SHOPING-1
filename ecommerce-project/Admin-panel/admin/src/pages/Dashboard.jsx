import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  FaBoxOpen,
  FaShoppingBag,
  FaUsers,
  FaRupeeSign,
  FaClock,
  FaExclamationTriangle,
  FaCheckCircle
} from 'react-icons/fa'
import {
  API_BASE_URL,
  formatCurrency,
  formatDate,
  getAuthConfig,
  getInitials,
  isCurrentMonth
} from '../lib/adminApi'

const initialDashboardState = {
  totalProducts: 0,
  totalOrders: 0,
  totalUsers: 0,
  totalRevenue: 0,
  pendingOrders: 0,
  completedOrders: 0,
  lowStockProducts: [],
  recentOrders: [],
  recentUsers: []
}

function Dashboard() {
  const [dashboard, setDashboard] = useState(initialDashboardState)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const [productsRes, ordersRes, usersRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/products`, getAuthConfig()),
        axios.get(`${API_BASE_URL}/orders`, getAuthConfig()),
        axios.get(`${API_BASE_URL}/users`, getAuthConfig())
      ])

      const products = productsRes.data.products || []
      const orders = ordersRes.data || []
      const users = usersRes.data || []
      const revenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)
      const pendingOrders = orders.filter(order =>
        ['pending', 'processing'].includes(order.status)
      ).length
      const completedOrders = orders.filter(order =>
        ['shipped', 'delivered'].includes(order.status)
      ).length
      const lowStockProducts = products
        .filter(product => Number(product.stock || 0) <= 5)
        .slice(0, 4)

      setDashboard({
        totalProducts: products.length,
        totalOrders: orders.length,
        totalUsers: users.length,
        totalRevenue: revenue,
        pendingOrders,
        completedOrders,
        lowStockProducts,
        recentOrders: [...orders]
          .sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0))
          .slice(0, 5),
        recentUsers: [...users]
          .sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0))
          .slice(0, 4)
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const insightCards = [
    {
      icon: <FaBoxOpen />,
      label: 'Inventory listed',
      value: dashboard.totalProducts,
      tone: 'blue'
    },
    {
      icon: <FaShoppingBag />,
      label: 'Orders captured',
      value: dashboard.totalOrders,
      tone: 'green'
    },
    {
      icon: <FaUsers />,
      label: 'Customers onboarded',
      value: dashboard.totalUsers,
      tone: 'amber'
    },
    {
      icon: <FaRupeeSign />,
      label: 'Revenue to date',
      value: formatCurrency(dashboard.totalRevenue),
      tone: 'pink'
    }
  ]

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Operations overview</p>
          <h1 className="page-title">Storefront command center</h1>
          <p className="page-copy">
            Track catalog growth, customer activity, and order flow from a calmer, more focused
            admin workspace.
          </p>
        </div>
        <div className="page-header-pill">
          <span className={`status-dot${loading ? '' : ' status-dot-live'}`} />
          <span>{loading ? 'Syncing data' : 'Live backend data'}</span>
        </div>
      </div>

      <div className="metric-grid">
        {insightCards.map(card => (
          <article key={card.label} className={`metric-card metric-card-${card.tone}`}>
            <div className="metric-icon">{card.icon}</div>
            <p className="metric-label">{card.label}</p>
            <h2 className="metric-value">{card.value}</h2>
          </article>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Priority queue</p>
              <h2>Today&apos;s focus</h2>
            </div>
          </div>

          <div className="insight-list">
            <article className="insight-item">
              <div className="insight-icon amber">
                <FaClock />
              </div>
              <div>
                <p className="insight-title">Pending fulfillment</p>
                <p className="insight-copy">
                  {dashboard.pendingOrders} orders still need packing, status updates, or shipment.
                </p>
              </div>
            </article>

            <article className="insight-item">
              <div className="insight-icon rose">
                <FaExclamationTriangle />
              </div>
              <div>
                <p className="insight-title">Low inventory watch</p>
                <p className="insight-copy">
                  {dashboard.lowStockProducts.length} highlighted products are nearing low stock.
                </p>
              </div>
            </article>

            <article className="insight-item">
              <div className="insight-icon green">
                <FaCheckCircle />
              </div>
              <div>
                <p className="insight-title">Customers added this month</p>
                <p className="insight-copy">
                  {dashboard.recentUsers.filter(user => isCurrentMonth(user.createdAt)).length} new
                  shoppers joined in the current month.
                </p>
              </div>
            </article>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Inventory watchlist</p>
              <h2>Low stock products</h2>
            </div>
          </div>

          {dashboard.lowStockProducts.length ? (
            <div className="stack-list">
              {dashboard.lowStockProducts.map(product => (
                <article key={product._id} className="stack-row">
                  <div className="stack-avatar soft-blue">{getInitials(product.name)}</div>
                  <div className="stack-content">
                    <p className="stack-title">{product.name}</p>
                    <p className="stack-subtitle">{product.category || 'Uncategorized product'}</p>
                  </div>
                  <div className="stack-meta">
                    <span className="badge badge-rose">{product.stock} left</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No low-stock alerts right now. Inventory levels are looking healthy.</p>
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">Recent orders</p>
              <h2>Latest transactions</h2>
            </div>
            <p className="panel-meta">Completed: {dashboard.completedOrders}</p>
          </div>

          {dashboard.recentOrders.length ? (
            <div className="stack-list">
              {dashboard.recentOrders.map(order => (
                <article key={order._id} className="stack-row">
                  <div className="stack-avatar soft-amber">#{order._id.slice(-4)}</div>
                  <div className="stack-content">
                    <p className="stack-title">{order.user?.name || 'Guest checkout'}</p>
                    <p className="stack-subtitle">
                      {order.items?.length || 0} items | {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="stack-meta stack-meta-right">
                    <p className="stack-price">{formatCurrency(order.totalAmount)}</p>
                    <span className={`badge badge-${order.status || 'pending'}`}>{order.status}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>Orders will appear here as soon as the backend returns transaction data.</p>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="panel-kicker">New customers</p>
              <h2>Fresh signups</h2>
            </div>
          </div>

          {dashboard.recentUsers.length ? (
            <div className="stack-list">
              {dashboard.recentUsers.map(user => (
                <article key={user._id} className="stack-row">
                  <div className="stack-avatar soft-green">{getInitials(user.name)}</div>
                  <div className="stack-content">
                    <p className="stack-title">{user.name}</p>
                    <p className="stack-subtitle">{user.email}</p>
                  </div>
                  <div className="stack-meta">
                    <span className={`badge ${user.isAdmin ? 'badge-blue' : 'badge-green'}`}>
                      {user.isAdmin ? 'Admin' : 'Customer'}
                    </span>
                    <p className="stack-date">{formatDate(user.createdAt)}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>Customer registrations will show up here once users start signing up.</p>
            </div>
          )}
        </section>
      </div>
    </section>
  )
}

export default Dashboard
