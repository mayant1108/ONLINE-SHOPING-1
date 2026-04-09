import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [error, setError] = useState('')
  const { register } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setError('')
      await register(name, email, password, inviteCode)
    } catch (registrationError) {
      setError(registrationError.message)
    }
  }

  return (
    <div className="admin-login">
      <div className="login-box">
        <h2>Admin Register</h2>
        <p className="login-note">
          Create a new admin account using the configured admin invite code.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Admin Invite Code</label>
            <input
              type="password"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              required
            />
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Register Admin
          </button>
        </form>

        <p className="login-switch">
          Already have an admin account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
