export const getApiErrorMessage = (error, fallbackMessage) => {
  if (error?.response?.data?.message) {
    return error.response.data.message
  }

  if (error?.code === 'ERR_NETWORK' || error?.message === 'Network Error') {
    return 'Cannot connect to the backend server. Start the backend on http://127.0.0.1:5000 and try again.'
  }

  return fallbackMessage
}
