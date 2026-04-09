import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const { register, user } = useAuth()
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
      await register(name, email, password)
      navigate('/profile')
    } catch (registerError) {
      setError(registerError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="auth-shell">
      <div className="auth-card">
        <div className="auth-copy">
          <span className="eyebrow">Create your account</span>
          <h1>Set up your ShopKart profile in under a minute.</h1>
          <p>
            Save delivery details, place orders faster, and keep your shopping activity organized.
          </p>
          <ul className="auth-checklist">
            <li>Start with a simple name, email, and password</li>
            <li>Update address details later from your profile</li>
            <li>Use the same account for orders and saved cart flow</li>
          </ul>
        </div>

        <div className="auth-form-card">
          <h2>Sign Up</h2>
          <p className="muted-text">Create your account to unlock checkout and order history.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="register-name">Name</label>
              <input
                id="register-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            {error && <div className="message error">{error}</div>}

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Sign Up'}
            </button>

            <p className="auth-footer">
              Already have an account? <Link to="/login" className="btn-inline">Login</Link>
            </p>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Register
