import { Link } from 'react-router-dom'
import { useState } from 'react'
import { FaArrowRight, FaShieldAlt, FaUserPlus } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [error, setError] = useState('')
  const { register } = useAuth()
  const { showToast } = useToast()

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setError('')
      await register(name, email, password, inviteCode)
      showToast({
        title: 'Admin created successfully',
        message: `${name || 'New admin'} can now access the dashboard.`,
        type: 'success'
      })
    } catch (registrationError) {
      setError(registrationError.message)
      showToast({
        title: 'Registration failed',
        message: registrationError.message,
        type: 'error'
      })
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-showcase">
        <p className="page-eyebrow">Secure onboarding</p>
        <h1>Create a new admin seat with the same premium experience.</h1>
        <p>
          Invite trusted teammates into the control center without breaking the updated visual
          language of the admin panel.
        </p>

        <div className="auth-feature-list">
          <article className="auth-feature-card">
            <div className="mini-metric-icon soft-blue">
              <FaUserPlus />
            </div>
            <div>
              <p className="preview-note-title">Fast onboarding</p>
              <p className="preview-note-copy">Create admin users in minutes with the invite code flow.</p>
            </div>
          </article>

          <article className="auth-feature-card">
            <div className="mini-metric-icon soft-green">
              <FaShieldAlt />
            </div>
            <div>
              <p className="preview-note-title">Protected access</p>
              <p className="preview-note-copy">The configured invite code keeps access limited to the right team.</p>
            </div>
          </article>
        </div>
      </div>

      <div className="auth-card">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">New admin access</p>
            <h2>Register Admin</h2>
          </div>
        </div>

        <p className="login-note">
          Fill in the new admin details and confirm them with the invite code.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="inviteCode">Admin Invite Code</label>
            <input
              id="inviteCode"
              type="password"
              value={inviteCode}
              onChange={(event) => setInviteCode(event.target.value)}
              required
            />
          </div>

          {error ? <p className="login-error">{error}</p> : null}

          <button type="submit" className="btn btn-primary btn-block">
            <span>Create Admin</span>
            <FaArrowRight />
          </button>
        </form>

        <p className="login-switch">
          Already have an admin account? <Link to="/login">Login</Link>
        </p>
      </div>
    </section>
  )
}

export default Register
