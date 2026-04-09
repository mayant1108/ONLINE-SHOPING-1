import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const { login, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      navigate('/profile')
    }
  }, [user, navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      setSubmitting(true)
      setError('')
      await login(email, password)
      navigate('/profile')
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-shell">
      <div className="auth-card">
        <div className="auth-copy">
          <span className="eyebrow">Welcome back</span>
          <h1>Log in and pick up where you left off.</h1>
          <p>
            Access your saved address, cart, and order history with one account.
          </p>
          <ul className="auth-checklist">
            <li>Track all previous orders in one place</li>
            <li>Use saved details for a faster checkout</li>
            <li>Manage your profile whenever you need</li>
          </ul>
        </div>

        <div className="auth-form-card">
          <h2>Login</h2>
          <p className="muted-text">Enter your account details below.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            {error && <div className="message error">{error}</div>}

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Logging In...' : 'Login'}
            </button>

            <p className="auth-footer">
              New here? <Link to="/signup" className="btn-inline">Create an account</Link>
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Login
