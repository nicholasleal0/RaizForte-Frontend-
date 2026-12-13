import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function EmailVerification({ email, onVerified }) {
  const { verifyEmail, resendVerification } = useAuth()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [recoveryCode, setRecoveryCode] = useState('')
  const [verifiedUser, setVerifiedUser] = useState(null)

  const handleVerify = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    const result = await verifyEmail(email, code.trim())
    if (result.success && result.anonymousRecoveryCode) {
      // Mostra o código de recuperação uma única vez antes de entrar:
      // é com ele que o mentorado reabre o espaço sem informar identidade.
      setVerifiedUser(result.user)
      setRecoveryCode(result.anonymousRecoveryCode)
    } else if (result.success) onVerified(result.user)
    else setError(result.error || 'Não foi possível verificar o e-mail')
    setLoading(false)
  }

  const handleResend = async () => {
    setLoading(true)
    setError('')
    const result = await resendVerification(email)
    if (result.success) setNotice('Se o e-mail estiver correto, um novo código foi enviado.')
    else setError(result.error || 'Não foi possível reenviar o código')
    setLoading(false)
  }

  if (recoveryCode) {
    return (
      <div className="space-y-4 rounded-lg border border-green-200 bg-green-50 p-4">
        <h2 className="text-lg font-semibold">Guarde seu código de recuperação anônimo</h2>
        <p className="text-sm text-gray-700">
          Com este código você reabre seu espaço anônimo sem informar e-mail nem
          senha. Ele aparece <strong>só agora</strong>: a equipe não consegue
          recuperá-lo para você. Anote ou tire uma foto e guarde em lugar seguro.
        </p>
        <p className="rounded bg-white px-4 py-3 text-center font-mono text-lg font-bold tracking-wider">
          {recoveryCode}
        </p>
        <Button type="button" className="w-full" onClick={() => onVerified(verifiedUser)}>
          Guardei meu código, continuar
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleVerify} className="space-y-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
      <h2 className="text-lg font-semibold">Verifique seu e-mail</h2>
      <p className="text-sm text-gray-700">
        Enviamos um código para {email}. Sem a verificação, a conta não acessa a
        plataforma. Dentro dela, seu perfil continua anônimo.
      </p>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>
      )}
      {notice && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">{notice}</div>
      )}
      <Input
        aria-label="Código de verificação"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Código recebido por e-mail"
        autoComplete="one-time-code"
      />
      <Button type="submit" className="w-full" disabled={loading || !code.trim()}>
        Confirmar código
      </Button>
      <Button type="button" variant="outline" className="w-full" onClick={handleResend} disabled={loading}>
        Reenviar código
      </Button>
      <p className="text-xs text-gray-600">
        O código expira em 10 minutos. A plataforma não armazena o código original.
      </p>
    </form>
  )
}
