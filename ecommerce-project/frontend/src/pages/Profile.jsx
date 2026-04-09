import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/formatters'

const emptyProfile = {
  name: '',
  email: '',
  address: {
    street: '',
    city: '',
    state: '',
    zip: '',
    country: ''
  }
}

function Profile() {
  const { user, loading, updateProfile } = useAuth()
  const [formData, setFormData] = useState(emptyProfile)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        address: {
          ...emptyProfile.address,
          ...(user.address || {})
        }
      })
    }
  }, [user])

  const handleChange = (event) => {
    const { name, value } = event.target

    if (name.startsWith('address.')) {
      const field = name.split('.')[1]
      setFormData((current) => ({
        ...current,
        address: {
          ...current.address,
          [field]: value
        }
      }))
      return
    }

    setFormData((current) => ({
      ...current,
      [name]: value
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setMessage({ type: '', text: '' })
      await updateProfile(formData)
      setMessage({ type: 'success', text: 'Profile saved successfully.' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="section-status">Loading account...</div>
  }

  if (!user) {
    return (
      <div className="empty-state">
        <h2>Please log in to access your profile</h2>
        <p>Sign in to manage your account details and saved address.</p>
        <Link to="/login" className="btn-primary">
          Login
        </Link>
      </div>
    )
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>Keep your account and delivery details up to date.</p>
        </div>
      </section>

      <section className="profile-layout">
        <div className="profile-form-card">
          <h2>Account Details</h2>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="profile-grid">
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input id="name" name="name" value={formData.name} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label htmlFor="street">Street</label>
                <input id="street" name="address.street" value={formData.address.street} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label htmlFor="city">City</label>
                <input id="city" name="address.city" value={formData.address.city} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label htmlFor="state">State</label>
                <input id="state" name="address.state" value={formData.address.state} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label htmlFor="zip">ZIP Code</label>
                <input id="zip" name="address.zip" value={formData.address.zip} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label htmlFor="country">Country</label>
                <input id="country" name="address.country" value={formData.address.country} onChange={handleChange} />
              </div>
            </div>

            {message.text && <div className={`message ${message.type}`}>{message.text}</div>}

            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        <aside className="account-card">
          <h2>Account Snapshot</h2>

          <div className="account-details">
            <div>
              <div className="account-label">Member</div>
              <strong>{user.name}</strong>
            </div>

            <div>
              <div className="account-label">Email</div>
              <strong>{user.email}</strong>
            </div>

            <div>
              <div className="account-label">Joined</div>
              <strong>{formatDate(user.createdAt) || 'Recently'}</strong>
            </div>

            <div>
              <div className="account-label">Saved address</div>
              <strong>{user.address?.city || 'Add your address details'}</strong>
            </div>
          </div>

          <Link to="/orders" className="btn-secondary">
            View Orders
          </Link>
        </aside>
      </section>
    </div>
  )
}

export default Profile
