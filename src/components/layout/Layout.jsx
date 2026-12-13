import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import BottomNavigation from './BottomNavigation'
import { Button } from '@/components/ui/button'

export default function Layout() {
  const { user, loading, logout, API_BASE, apiFetch, checkAuth } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login')
    }
  }, [user, loading, navigate])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white font-bold text-xl">RF</span>
          </div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (user.user_type === 'mentor' && !user.mentor_profile?.is_approved) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-lg border border-blue-200 bg-white p-6 text-center space-y-4">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto">
            <span className="text-white font-bold text-xl">RF</span>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Aguardando aprovação</h1>
          <p className="text-sm text-gray-600">
            Sua conta de mentor foi verificada e está aguardando aprovação da
            equipe. Por segurança, as áreas da plataforma só são liberadas
            depois da aprovação.
          </p>
          <Button type="button" variant="outline" className="w-full" onClick={logout}>
            Sair
          </Button>
        </div>
      </div>
    )
  }

  const restoreAdmin = async () => {
    try {
      const response = await apiFetch(`${API_BASE}/admin/restore-admin`, {
        method: 'POST',
      })
      if (response.ok) {
        await checkAuth()
        navigate('/admin')
      }
    } catch {
      // Mantém o banner; o admin pode tentar de novo.
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {user.view_as && (
        <div className="bg-amber-100 border-b border-amber-300 text-amber-900 px-4 py-2 flex items-center justify-center gap-3 text-sm">
          <span>
            Visualizando como {user.view_as === 'mentor' ? 'mentor' : 'jovem'}.
            Seu papel real continua administrador.
          </span>
          <Button type="button" size="sm" variant="outline" onClick={restoreAdmin}>
            Voltar para admin
          </Button>
        </div>
      )}
      <main className="container mx-auto px-4 py-6">
        <Outlet />
      </main>
      <BottomNavigation />
    </div>
  )
}

