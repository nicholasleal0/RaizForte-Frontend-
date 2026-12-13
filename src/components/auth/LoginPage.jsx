import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import EmailVerification from './EmailVerification'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LogIn } from 'lucide-react'

export default function LoginPage() {
  const { login, anonymousLogin, user } = useAuth()
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [recoveryCode, setRecoveryCode] = useState('')
  const [showAnonymousLogin, setShowAnonymousLogin] = useState(false)
  const [verificationEmail, setVerificationEmail] = useState('')

  // Redirecionar se já estiver logado
  useEffect(() => {
    if (user) {
      navigate('/home')
    }
  }, [user, navigate])

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.email || !formData.password) {
      setError('Email e senha são obrigatórios')
      return
    }
    
    setLoading(true)
    setError('')
    
    try {
      const result = await login(formData.email, formData.password)
      
      if (result.success) {
        navigate('/home')
      } else if (result.code === 'email_not_verified') {
        setVerificationEmail(result.email || formData.email)
      } else {
        setError(result.error)
      }
    } catch {
      setError('Erro ao fazer login')
    } finally {
      setLoading(false)
    }
  }

  const handleAnonymousLogin = async (event) => {
    event.preventDefault()
    if (!recoveryCode.trim()) {
      setError('Digite seu código de recuperação anônimo')
      return
    }
    setLoading(true)
    setError('')
    try {
      const result = await anonymousLogin(recoveryCode.trim())
      if (result.success) navigate('/home')
      else setError(result.error || 'Código de recuperação inválido')
    } catch {
      setError('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-xl">RF</span>
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Projeto Raiz Forte
          </CardTitle>
          <CardDescription>
            Entre na sua conta para continuar
          </CardDescription>
        </CardHeader>

        <CardContent>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {verificationEmail ? (
            <EmailVerification
              email={verificationEmail}
              onVerified={() => navigate('/home')}
            />
          ) : (
          <>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="seu@email.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder="Sua senha"
                required
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Entrando...' : (
                <>
                  <LogIn className="w-4 h-4 mr-2" /> Entrar
                </>
              )}
            </Button>
          </form>

          <div className="mt-5 border-t pt-5">
            <Button type="button" variant="outline" className="w-full" onClick={() => setShowAnonymousLogin(!showAnonymousLogin)}>
              {showAnonymousLogin ? 'Fechar acesso anônimo' : 'Entrar sem informar identidade'}
            </Button>
            {showAnonymousLogin && (
              <form onSubmit={handleAnonymousLogin} className="mt-3 space-y-3">
                <p className="text-sm text-gray-600">Use o código que foi mostrado quando seu espaço anônimo foi criado. Ele não é recuperável pela equipe.</p>
                <Input
                  aria-label="Código de recuperação anônimo"
                  value={recoveryCode}
                  onChange={(e) => setRecoveryCode(e.target.value)}
                  placeholder="RF-XXXX-XXXX-XXXX-XXXX-XXXX"
                  autoComplete="off"
                />
                <Button type="submit" disabled={loading} className="w-full">Reabrir meu espaço anônimo</Button>
              </form>
            )}
          </div>

          </>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Não tem uma conta?{' '}
              <Link to="/register" className="text-blue-600 hover:underline">
                Cadastre-se
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

