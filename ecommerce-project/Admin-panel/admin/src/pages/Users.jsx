import { useEffect, useState } from 'react'
import axios from 'axios'
import { FaSearch, FaSyncAlt, FaUserShield, FaUsers } from 'react-icons/fa'
import {
  API_BASE_URL,
  formatDate,
  getAuthConfig,
  getInitials,
  isCurrentMonth
} from '../lib/adminApi'

function Users() {
  const [users, setUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/users`, getAuthConfig())
      setUsers(response.data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user => {
    const searchableText = `${user.name || ''} ${user.email || ''} ${
      user.isAdmin ? 'admin' : 'customer'
    }`.toLowerCase()

    return searchableText.includes(searchTerm.toLowerCase())
  })

  const totalAdmins = users.filter(user => user.isAdmin).length
  const joinedThisMonth = users.filter(user => isCurrentMonth(user.createdAt)).length

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-eyebrow">Customer directory</p>
          <h1 className="page-title">Accounts portal</h1>
          <p className="page-copy">
            Review customer registrations, admin access, and signup dates from a table built for
            fast scanning.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={fetchUsers}>
          <FaSyncAlt />
          <span>Refresh List</span>
        </button>
      </div>

      <div className="toolbar-grid">
        <div className="metric-strip">
          <article className="mini-metric-card">
            <div className="mini-metric-icon soft-blue">
              <FaUsers />
            </div>
            <div>
              <p className="mini-metric-label">Total Accounts</p>
              <h2>{users.length}</h2>
            </div>
          </article>

          <article className="mini-metric-card">
            <div className="mini-metric-icon soft-green">
              <FaUserShield />
            </div>
            <div>
              <p className="mini-metric-label">Admin Access</p>
              <h2>{totalAdmins}</h2>
            </div>
          </article>
        </div>

        <label className="search-field">
          <FaSearch />
          <input
            type="search"
            placeholder="Search by name, email, or access level..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </label>
      </div>

      <section className="panel table-panel">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Live member list</p>
            <h2>Customer and admin accounts</h2>
          </div>
          <p className="panel-meta">
            {loading ? 'Loading members...' : `${joinedThisMonth} joined this month`}
          </p>
        </div>

        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Identity</th>
                <th>Access</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length ? (
                filteredUsers.map(user => (
                  <tr key={user._id}>
                    <td>
                      <div className="table-identity">
                        <div className={`table-avatar ${user.isAdmin ? 'soft-blue' : 'soft-green'}`}>
                          {getInitials(user.name)}
                        </div>
                        <div>
                          <p className="table-title">{user.name || 'Unnamed account'}</p>
                          <p className="table-subtitle">
                            {user.isAdmin ? 'Admin profile' : 'Customer profile'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="table-strong">#{user._id.slice(-6).toUpperCase()}</p>
                    </td>
                    <td>
                      <span className={`badge ${user.isAdmin ? 'badge-blue' : 'badge-green'}`}>
                        {user.isAdmin ? 'Administrator' : 'Customer'}
                      </span>
                    </td>
                    <td>
                      <p className="table-muted">{user.email || 'No email available'}</p>
                    </td>
                    <td>
                      <p className="table-strong">{formatDate(user.createdAt)}</p>
                    </td>
                    <td>
                      <span className="badge badge-neutral">Active</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="empty-state table-empty-state">
                      <p>
                        {loading
                          ? 'Fetching users from the backend...'
                          : 'No accounts matched your search yet.'}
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

export default Users
