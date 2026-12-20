import { createBrowserRouter, Navigate } from 'react-router'
import { ProtectedLayout } from '../components/AppLayout'
import LoginPage from '../pages/LoginPage'
import ForgotPasswordPage from '../pages/ForgotPasswordPage'
import ResetPasswordPage from '../pages/ResetPasswordPage'
import DashboardPage from '../pages/DashboardPage'
import ProductsPage from '../pages/ProductsPage'
import ProductFormPage from '../pages/ProductFormPage'
import PackagesPage from '../pages/PackagesPage'
import PackageFormPage from '../pages/PackageFormPage'
import OrdersPage from '../pages/OrdersPage'
import OrderDetailPage from '../pages/OrderDetailPage'
import PaymentsPage from '../pages/PaymentsPage'
import PaymentDetailPage from '../pages/PaymentDetailPage'
import ReportsPage from '../pages/ReportsPage'
import RekeningPage from '../pages/RekeningPage'
import RekeningFormPage from '../pages/RekeningFormPage'

export const router = createBrowserRouter(
  [
    { path: '/login', Component: LoginPage },
    { path: '/lupa-password', Component: ForgotPasswordPage },
    { path: '/reset/:token', Component: ResetPasswordPage },
    { path: '/reset-password', Component: ResetPasswordPage },
    {
      path: '/',
      Component: ProtectedLayout,
      children: [
        { index: true, Component: DashboardPage },
        { path: 'produk', Component: ProductsPage },
        { path: 'produk/tambah', Component: ProductFormPage },
        { path: 'produk/:id/ubah', Component: ProductFormPage },
        { path: 'paket', Component: PackagesPage },
        { path: 'paket/tambah', Component: PackageFormPage },
        { path: 'paket/:id/ubah', Component: PackageFormPage },
        { path: 'rekening', Component: RekeningPage },
        { path: 'rekening/tambah', Component: RekeningFormPage },
        { path: 'rekening/:id/ubah', Component: RekeningFormPage },
        { path: 'pesanan', Component: OrdersPage },
        { path: 'pesanan/:nomor', Component: OrderDetailPage },
        { path: 'pembayaran', Component: PaymentsPage },
        { path: 'pembayaran/:id', Component: PaymentDetailPage },
        { path: 'laporan', Component: ReportsPage },
        { path: '*', element: <Navigate to="/" replace /> },
      ],
    },
  ],
  { basename: '/admin' },
)
