import React from 'react'
import { Toaster } from 'react-hot-toast'

import './App.css'
import './styles/theme.css'
import AppRoutes from './routes/AppRoutes'
import ThemeToggle from './components/ThemeToggle'
import { AuthProvider } from './context/AuthContext'

function App() {


  return (
    // AuthProvider lets every page know who is logged in
    <AuthProvider>
      <AppRoutes />
      <ThemeToggle />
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
    </AuthProvider>
  )
}

export default App
