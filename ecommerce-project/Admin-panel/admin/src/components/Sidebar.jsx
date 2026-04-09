import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FaHome, FaBox, FaShoppingBag, FaUsers, FaSignOutAlt } from 'react-icons/fa'

function Sidebar() {
  const { logout } = useAuth()

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">Admin Panel</div>
      <ul className="sidebar-menu">
        <li>
          <NavLink to="/">
            <FaHome /> Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink to="/products">
            <FaBox /> Products
          </NavLink>
        </li>
        <li>
          <NavLink to="/orders">
            <FaShoppingBag /> Orders
          </NavLink>
        </li>
        <li>
          <NavLink to="/users">
            <FaUsers /> Users
          </NavLink>
        </li>
        <li>
          <a href="#" onClick={logout}>
            <FaSignOutAlt /> Logout
          </a>
        </li>
      </ul>
    </aside>
  )
}

export default Sidebar