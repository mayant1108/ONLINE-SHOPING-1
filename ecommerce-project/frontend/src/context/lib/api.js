import axios from 'axios'

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

export const API_BASE_URL =
  configuredBaseUrl ||
  (import.meta.env.DEV ? '/api' : 'http://127.0.0.1:5000/api')

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000
})

export default api
