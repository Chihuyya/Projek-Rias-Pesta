import { useState, type ButtonHTMLAttributes, type ChangeEventHandler, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Eye, EyeOff, X, Inbox, LoaderCircle } from 'lucide-react'

export const formatRupiah = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="font-display text-3xl font-semibold tracking-tight text-neutral-900">{title}</h1>{subtitle && <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>}</div>{action}</div>
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-neutral-200 bg-white p-5 shadow-[0_8px_30px_rgba(28,25,23,0.04)] ${className}`}>{children}</section>
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outlined' | 'danger' | 'green'; loading?: boolean }
export function Button({ variant = 'primary', loading, className = '', children, disabled, ...props }: ButtonProps) {
  const styles = {
    primary: 'bg-primary text-white hover:bg-primary-800',
    secondary: 'bg-primary-50 text-primary hover:bg-primary-100',
    outlined: 'border border-neutral-200 bg-white text-neutral-700 hover:border-primary-100 hover:text-primary',
    danger: 'bg-error text-white hover:bg-red-800',
    green: 'bg-success text-white hover:bg-green-800',
  }
  return <button className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-150 active:scale-[0.98] focus:outline-none focus:ring-4 focus:ring-primary-100 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`} disabled={disabled || loading} {...props}>{loading && <LoaderCircle size={16} className="animate-spin" />}{children}</button>
}

type FieldProps = {
  label: string
  error?: string
  multiline?: boolean
  options?: { label: string; value: string }[]
  hint?: string
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> &
  Pick<TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows'>
export function Field({ label, error, multiline, options, hint, className = '', type, ...props }: FieldProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password' && !multiline && !options
  const control = `mt-2 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:ring-4 ${error ? 'border-error focus:border-error focus:ring-error-50' : 'border-neutral-200 focus:border-primary focus:ring-primary-50'} ${isPassword ? 'pr-11' : ''} ${className}`
  return <label className="block text-sm font-semibold text-neutral-700"><span>{label}</span>
    {options ? <select className={control} {...props as SelectHTMLAttributes<HTMLSelectElement>}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
      : multiline ? <textarea className={`${control} min-h-24 resize-y`} {...props as TextareaHTMLAttributes<HTMLTextAreaElement>} />
      : isPassword ? <div className="relative"><input className={control} type={showPassword ? 'text' : 'password'} {...props as InputHTMLAttributes<HTMLInputElement>} /><button type="button" onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 rounded-lg p-1 text-neutral-400 transition hover:text-primary focus:outline-none">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
      : <input className={control} type={type} {...props as InputHTMLAttributes<HTMLInputElement>} />}
    {hint && !error && <span className="mt-1.5 block text-xs font-normal text-neutral-500">{hint}</span>}
    {error && <span className="mt-1.5 block text-xs font-medium text-error">{error}</span>}
  </label>
}

export function Badge({ status }: { status: string }) {
  const green = ['Tervalidasi', 'DP Terbayar', 'Terverifikasi', 'Acara Selesai', 'Lunas', 'Aktif', 'DP Terverifikasi']
  const red = ['Ditolak', 'Nonaktif']
  const tone = green.includes(status) ? 'bg-success-50 text-success' : red.includes(status) ? 'bg-error-50 text-error' : status === 'Perlu Klarifikasi' ? 'bg-primary-50 text-primary' : 'bg-neutral-100 text-neutral-600'
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{status}</span>
}

export function Table({ headers, children }: { headers: string[]; children: ReactNode }) {
  return <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white"><table className="w-full min-w-max text-left text-sm"><thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500"><tr>{headers.map((header) => <th key={header} className="px-4 py-3.5 font-semibold">{header}</th>)}</tr></thead><tbody className="divide-y divide-neutral-100">{children}</tbody></table></div>
}

export function Empty({ title, description }: { title: string; description?: string }) {
  return <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-white p-8 text-center"><span className="mb-3 rounded-full bg-primary-50 p-3 text-primary"><Inbox size={22} /></span><p className="font-semibold text-neutral-800">{title}</p>{description && <p className="mt-1 max-w-sm text-sm text-neutral-500">{description}</p>}</div>
}

export function Modal({ open, title, children, onClose, footer }: { open: boolean; title: string; children: ReactNode; onClose: () => void; footer?: ReactNode }) {
  if (!open) return null
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true"><div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-semibold">{title}</h2><button onClick={onClose} className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100" aria-label="Tutup"><X size={18} /></button></div><div className="text-sm text-neutral-600">{children}</div>{footer && <div className="mt-6 flex justify-end gap-2">{footer}</div>}</div></div>
}

export function Tabs({ items, active, onChange }: { items: { value: string; label: string; count?: number }[]; active: string; onChange: (value: string) => void }) {
  return <div className="flex gap-1 border-b border-neutral-200">{items.map((item) => <button key={item.value} onClick={() => onChange(item.value)} className={`border-b-2 px-4 py-3 text-sm font-semibold ${active === item.value ? 'border-primary text-primary' : 'border-transparent text-neutral-500 hover:text-neutral-800'}`}>{item.label}{item.count !== undefined && <span className="ml-2 rounded-full bg-neutral-100 px-2 py-0.5 text-xs">{item.count}</span>}</button>)}</div>
}

export function Chips({ items, active, onChange }: { items: string[]; active: string; onChange: (value: string) => void }) {
  return <div className="flex flex-wrap gap-2">{items.map((item) => <button key={item} onClick={() => onChange(item)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${active === item ? 'border-primary bg-primary text-white' : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-100'}`}>{item}</button>)}</div>
}

export function Pagination() {
  return <div className="mt-4 flex items-center justify-between text-sm text-neutral-500"><span>Halaman 1 dari 1</span><div className="flex gap-2"><Button variant="outlined" disabled>Sebelumnya</Button><Button variant="outlined" disabled>Berikutnya</Button></div></div>
}
