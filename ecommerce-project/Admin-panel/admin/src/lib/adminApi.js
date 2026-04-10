export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'

export const getAuthConfig = () => {
  const token = localStorage.getItem('adminToken')

  return token
    ? {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    : {}
}

export const formatCurrency = (value) => {
  const amount = Number(value || 0)
  return `Rs ${amount.toLocaleString('en-IN')}`
}

export const getApiErrorMessage = (error, fallbackMessage) => {
  if (error?.response?.data?.message) {
    return error.response.data.message
  }

  if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    return 'Cannot connect to the backend server. Start the backend and try again.'
  }

  return fallbackMessage
}

export const formatDate = (value, fallback = 'N/A') => {
  if (!value) {
    return fallback
  }

  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    return fallback
  }

  return parsedDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

export const getInitials = (value = 'Admin User') =>
  value
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('')

export const isCurrentMonth = (value) => {
  if (!value) {
    return false
  }

  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    return false
  }

  const now = new Date()

  return (
    parsedDate.getMonth() === now.getMonth() &&
    parsedDate.getFullYear() === now.getFullYear()
  )
}
