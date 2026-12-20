import { RouterProvider } from 'react-router'
import { AuthProvider } from './app/AuthContext'
import { ToastProvider } from './components/Toast'
import { router } from './app/routes'

export default function App() {
  return <AuthProvider><ToastProvider><RouterProvider router={router} /></ToastProvider></AuthProvider>
}
