import React from 'react'
import { Toaster } from 'react-hot-toast'

import './App.css'
import './styles/theme.css'
import AppRoutes from './routes/AppRoutes'
import { AuthProvider } from './context/AuthContext'

function App() {


  return (
    // AuthProvider lets every page know who is logged in
    <AuthProvider>
      <AppRoutes />
      {/* shows the small success / error pop-ups (toasts) */}
      <Toaster position="top-center" />
    </AuthProvider>
  )
}

export default App
