import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FaHome,
  FaBoxOpen,
  FaShoppingBag,
  FaUsers,
  FaSignOutAlt,
  FaChartLine
} from 'react-icons/fa'
import { getInitials } from '../lib/adminApi'
import { useToast } from '../context/ToastContext'

function Sidebar() {
  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigationItems = [
    { to: '/', icon: <FaHome />, label: 'Overview', end: true },
    { to: '/products', icon: <FaBoxOpen />, label: 'Products' },
    { to: '/orders', icon: <FaShoppingBag />, label: 'Orders' },
    { to: '/users', icon: <FaUsers />, label: 'Customers' }
  ]

  const handleLogout = () => {
    logout()
    showToast({
      title: 'Logged out successfully',
      message: 'Your admin session has been ended safely.',
      type: 'success'
    })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand-card">
        <div className="sidebar-brand-icon">
          <FaChartLine />
        </div>
        <div>
          <p className="sidebar-label">Control Center</p>
          <h1 className="sidebar-title">Commerce Admin</h1>
          <p className="sidebar-copy">
            Manage inventory, orders, and customer activity from one polished workspace.
          </p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navigationItems.map(item => (
          <NavLink
            key={item.to}
            end={item.end}
            to={item.to}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user-card">
          <div className="sidebar-user-avatar">{getInitials(user?.name)}</div>
          <div>
            <p className="sidebar-user-name">{user?.name || 'Admin User'}</p>
            <p className="sidebar-user-role">{user?.email || 'Administrator'}</p>
          </div>
        </div>

        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
