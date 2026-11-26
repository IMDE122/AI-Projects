import { create } from 'zustand'
import { useEffect } from 'react'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'

interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  duration?: number
}

interface ToastState {
  toasts: Toast[]
  addToast: (message: string, type: Toast['type'], duration?: number) => string
  removeToast: (id: string) => void
}

export const useToast = create<ToastState>((set) => ({
  toasts: [],
  addToast: (message, type, duration = 4000) => {
    const id = Math.random().toString(36).substr(2, 9)
    set((state) => ({ toasts: [...state.toasts, { id, message, type, duration }] }))
    return id
  },
  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
  },
}))

const icons = {
  success: <CheckCircle className="size-5 text-green-500" />,
  error: <AlertCircle className="size-5 text-destructive" />,
  warning: <AlertTriangle className="size-5 text-amber-500" />,
  info: <Info className="size-5 text-primary" />,
}

const borders = {
  success: 'border-green-500',
  error: 'border-destructive',
  warning: 'border-amber-500',
  info: 'border-primary',
}

export function Toaster() {
  const { toasts, removeToast } = useToast()

  useEffect(() => {
    const timers = toasts.map((toast) => {
      if (toast.duration && toast.duration > 0) {
        return setTimeout(() => removeToast(toast.id), toast.duration)
      }
      return null
    }).filter(Boolean) as NodeJS.Timeout[]

    return () => timers.forEach(clearTimeout)
  }, [toasts, removeToast])

  return (
    <div id="toast-container" className="fixed bottom-4 right-4 z-50 flex flex-col gap-2" aria-live="polite" aria-label="Notifications">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${borders[toast.type]}`}
          role="alert"
        >
          {icons[toast.type]}
          <span className="flex-1 text-sm">{toast.message}</span>
          <button
            onClick={() => removeToast(toast.id)}
            className="btn-ghost size-8 text-muted-foreground hover:text-foreground"
            aria-label="Dismiss"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}

// Helper functions for easy toast usage
export const toast = {
  success: (message: string, duration?: number) => useToast.getState().addToast(message, 'success', duration),
  error: (message: string, duration?: number) => useToast.getState().addToast(message, 'error', duration),
  warning: (message: string, duration?: number) => useToast.getState().addToast(message, 'warning', duration),
  info: (message: string, duration?: number) => useToast.getState().addToast(message, 'info', duration),
}