import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import MarketplacePage from './pages/MarketplacePage'
import AssetPage from './pages/AssetPage'
import AuthPage from './pages/AuthPage'
import UploadPage from './pages/UploadPage'
import DashboardPage from './pages/DashboardPage'
import ProfilePage from './pages/ProfilePage'
import CartPage from './pages/CartPage'
import AuthCallback from './pages/AuthCallback'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen cyber-bg flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-2 border-t-cyber-purple border-r-cyber-cyan border-b-cyber-pink border-l-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="font-mono text-cyber-cyan text-sm tracking-widest">INITIALIZING...</p>
      </div>
    </div>
  )
  if (!user) return <Navigate to="/auth" replace />
  return children
}

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Layout />}>
      <Route index element={<HomePage />} />
      <Route path="marketplace" element={<MarketplacePage />} />
      <Route path="asset/:id" element={<AssetPage />} />
      <Route path="auth" element={<AuthPage />} />
      <Route path="auth/callback" element={<AuthCallback />} />
      <Route path="cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
      <Route path="upload" element={<ProtectedRoute><UploadPage /></ProtectedRoute>} />
      <Route path="dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="profile/:username" element={<ProfilePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes>
)

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#0a0a1a',
              color: '#e0e0ff',
              border: '1px solid rgba(180,79,255,0.3)',
              fontFamily: 'Rajdhani, sans-serif',
              fontSize: '15px',
            },
            success: { iconTheme: { primary: '#00f5ff', secondary: '#0a0a1a' } },
            error:   { iconTheme: { primary: '#ff2d8a', secondary: '#0a0a1a' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  )
}
