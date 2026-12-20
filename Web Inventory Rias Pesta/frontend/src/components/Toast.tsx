import { createContext, useContext, useState, type ReactNode } from 'react'
import { CheckCircle2, AlertCircle, X } from 'lucide-react'

type ToastType = 'success' | 'error'
type ToastContextValue = { showToast: (message: string, type?: ToastType) => void }
const ToastContext = createContext<ToastContextValue>({ showToast: () => undefined })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null)
  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 3500)
  }
  return <ToastContext.Provider value={{ showToast }}>{children}{toast && <div className={`toast-enter fixed bottom-5 right-5 z-[60] flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-xl ${toast.type === 'success' ? 'border-success-100 bg-success-50 text-success' : 'border-error-100 bg-error-50 text-error'}`}>{toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}<span>{toast.message}</span><button onClick={() => setToast(null)} aria-label="Tutup"><X size={16} /></button></div>}</ToastContext.Provider>
}
export const useToast = () => useContext(ToastContext)
