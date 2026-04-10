import { createContext, useContext, useRef, useState } from 'react'
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from 'react-icons/fa'

const ToastContext = createContext(null)

const toastIcons = {
  success: <FaCheckCircle />,
  error: <FaExclamationCircle />,
  info: <FaInfoCircle />
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timeoutRefs = useRef(new Map())

  const dismissToast = (id) => {
    const timeoutId = timeoutRefs.current.get(id)

    if (timeoutId) {
      window.clearTimeout(timeoutId)
      timeoutRefs.current.delete(id)
    }

    setToasts(currentToasts => currentToasts.filter(toast => toast.id !== id))
  }

  const showToast = ({
    title,
    message = '',
    type = 'success',
    duration = 3200
  }) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    const nextToast = {
      id,
      title,
      message,
      type
    }

    setToasts(currentToasts => [...currentToasts, nextToast])

    const timeoutId = window.setTimeout(() => {
      dismissToast(id)
    }, duration)

    timeoutRefs.current.set(id, timeoutId)
  }

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      <div className="toast-stack" aria-live="polite" aria-atomic="true">
        {toasts.map(toast => (
          <article key={toast.id} className={`toast toast-${toast.type}`}>
            <div className="toast-icon">{toastIcons[toast.type] || toastIcons.info}</div>
            <div className="toast-body">
              <p className="toast-title">{toast.title}</p>
              {toast.message ? <p className="toast-message">{toast.message}</p> : null}
            </div>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <FaTimes />
            </button>
          </article>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
