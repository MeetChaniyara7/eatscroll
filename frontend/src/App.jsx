import React from 'react'
import { Toaster } from 'react-hot-toast'

import './App.css'
import './styles/theme.css'
import AppRoutes from './routes/AppRoutes'
import ThemeToggle from './components/ThemeToggle'
import SocketNotifications from './components/SocketNotifications'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

function App() {


  return (
    // AuthProvider lets every page know who is logged in
    <AuthProvider>
      {/* CartProvider is inside AuthProvider because the cart needs to know who is logged in */}
      <CartProvider>
      <AppRoutes />
      <ThemeToggle />
      {/* real-time toasts (new order, order status, likes, comments) */}
      <SocketNotifications />
      {/* shows the small success / error pop-ups (toasts), coloured with our theme */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: 'var(--color-surface)',
            color: 'var(--color-text)',
            border: '1px solid var(--color-border)',
            fontFamily: 'var(--font-stack)'
          }
        }}
      />
      </CartProvider>
    </AuthProvider>
  )
}

export default App
