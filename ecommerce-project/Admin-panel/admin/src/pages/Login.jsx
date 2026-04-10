import { Link } from 'react-router-dom'
import { useState } from 'react'
import { FaArrowRight, FaChartLine, FaShieldAlt } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const { showToast } = useToast()

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setError('')
      await login(email, password)
      showToast({
        title: 'Login successful',
        message: 'Welcome back to the admin panel.',
        type: 'success'
      })
    } catch (loginError) {
      setError(loginError.message)
      showToast({
        title: 'Login failed',
        message: loginError.message,
        type: 'error'
      })
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-showcase">
        <p className="page-eyebrow">Admin workspace</p>
        <h1>Elegant control for your online store.</h1>
        <p>
          Sign in to manage products, orders, and customers from a redesigned dashboard inspired
          by modern internal tools.
        </p>

        <div className="auth-feature-list">
          <article className="auth-feature-card">
            <div className="mini-metric-icon soft-blue">
              <FaChartLine />
            </div>
            <div>
              <p className="preview-note-title">Live metrics</p>
              <p className="preview-note-copy">Track revenue, stock, and customer growth in one place.</p>
            </div>
          </article>

          <article className="auth-feature-card">
            <div className="mini-metric-icon soft-green">
              <FaShieldAlt />
            </div>
            <div>
              <p className="preview-note-title">Admin-only access</p>
              <p className="preview-note-copy">Only verified admin accounts can enter this panel.</p>
            </div>
          </article>
        </div>
      </div>

      <div className="auth-card">
        <div className="panel-heading">
          <div>
            <p className="panel-kicker">Welcome back</p>
            <h2>Admin Login</h2>
          </div>
        </div>

        <p className="login-note">
          Use your admin email and password to continue into the dashboard.
        </p>

        <form onSubmit={handleSubmit}>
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

          {error ? <p className="login-error">{error}</p> : null}

          <button type="submit" className="btn btn-primary btn-block">
            <span>Enter Dashboard</span>
            <FaArrowRight />
          </button>
        </form>

        <p className="login-switch">
          Need an admin account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </section>
  )
}

export default Login
