import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth()

  if (loading) return (
    <div className="flex items-center justify-center h-screen text-gray-400">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  // Non connecté → retour à l'accueil (pas au login directement)
  if (!user) return <Navigate to="/" replace />

  // Rôle insuffisant → dashboard
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/app/dashboard" replace />
  }

  return children
}