import { createContext, useState, useContext, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'

const getApiErrorMessage = (error, fallbackMessage) => {
  if (error?.response?.data?.message) {
    return error.response.data.message
  }

  if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    return 'Cannot connect to the backend server. Start the backend and try again.'
  }

  return fallbackMessage
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem('adminToken')
    if (token) {
      try {
        const response = await axios.get(`${API_BASE_URL}/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (response.data.isAdmin) {
          setUser(response.data)
        } else {
          localStorage.removeItem('adminToken')
        }
      } catch (error) {
        localStorage.removeItem('adminToken')
      }
    }
    setLoading(false)
  }

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email,
        password
      })

      if (!response.data.user.isAdmin) {
        throw new Error('This account is not an admin. Promote the user to admin before logging in here.')
      }

      localStorage.setItem('adminToken', response.data.token)
      setUser(response.data.user)
      return response.data
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Admin login failed'))
    }
  }

  const register = async (name, email, password, inviteCode) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/admin-register`, {
        name,
        email,
        password,
        inviteCode
      })

      localStorage.setItem('adminToken', response.data.token)
      setUser(response.data.user)
      return response.data
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Admin registration failed'))
    }
  }

  const logout = () => {
    localStorage.removeItem('adminToken')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
