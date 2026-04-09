import { createContext, useState, useContext, useEffect } from 'react'
import api from '../lib/api'
import { getApiErrorMessage } from '../lib/apiError'

const AuthContext = createContext(null)

const normalizeUser = (user) => {
  if (!user) {
    return null
  }

  return {
    ...user,
    id: user.id ?? user._id,
    address: {
      street: '',
      city: '',
      state: '',
      zip: '',
      country: '',
      ...(user.address || {})
    }
  }
}

const getToken = () => localStorage.getItem('token')

const getAuthConfig = (token = getToken()) => ({
  headers: token ? { Authorization: `Bearer ${token}` } : {}
})

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      setLoading(false)
      return
    }

    fetchProfile(token).catch(() => null)
  }, [])

  const fetchProfile = async (token = getToken()) => {
    try {
      const response = await api.get('/auth/profile', getAuthConfig(token))
      const nextUser = normalizeUser(response.data)
      setUser(nextUser)
      return nextUser
    } catch (error) {
      localStorage.removeItem('token')
      setUser(null)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', response.data.token)
      const nextUser = normalizeUser(response.data.user)
      setUser(nextUser)
      return nextUser
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Login failed'))
    }
  }

  const register = async (name, email, password) => {
    try {
      const response = await api.post('/auth/register', { name, email, password })
      localStorage.setItem('token', response.data.token)
      const nextUser = normalizeUser(response.data.user)
      setUser(nextUser)
      return nextUser
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Registration failed'))
    }
  }

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData, getAuthConfig())
      const nextUser = normalizeUser(response.data)
      setUser(nextUser)
      return nextUser
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Profile update failed'))
    }
  }

  const refreshProfile = async () => {
    const token = getToken()
    if (!token) {
      setUser(null)
      return null
    }

    return fetchProfile(token)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshProfile,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
