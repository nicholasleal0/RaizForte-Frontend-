import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAuth } from '../../contexts/AuthContext'
import EmailVerification from './EmailVerification'
import LoginPage from './LoginPage'
import RegisterPage from './RegisterPage'

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const auth = {
  user: null,
  login: vi.fn(),
  anonymousLogin: vi.fn(),
  register: vi.fn(),
  verifyEmail: vi.fn(),
  resendVerification: vi.fn(),
  API_BASE: 'http://localhost:5001/api',
}

function renderWithHome(element, path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={path} element={element} />
        <Route path="/home" element={<div>Página inicial</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  useAuth.mockReturnValue(auth)
  // RegisterPage busca os nichos ao montar; nos testes, lista vazia.
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true,
    json: async () => ({ niches: [] }),
  })))
})

describe('LoginPage', () => {
  it('login válido chama a API e navega para /home', async () => {
    auth.login.mockResolvedValue({ success: true, user: { id: 1 } })
    const user = userEvent.setup()
    renderWithHome(<LoginPage />, '/login')

    await user.type(screen.getByLabelText('Email'), 'jovem@exemplo.com')
    await user.type(screen.getByLabelText('Senha'), 'Senha-123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(auth.login).toHaveBeenCalledWith('jovem@exemplo.com', 'Senha-123')
    expect(await screen.findByText('Página inicial')).toBeInTheDocument()
  })

  it('credencial inválida mostra o erro e não navega', async () => {
    auth.login.mockResolvedValue({ success: false, error: 'Credenciais inválidas' })
    const user = userEvent.setup()
    renderWithHome(<LoginPage />, '/login')

    await user.type(screen.getByLabelText('Email'), 'jovem@exemplo.com')
    await user.type(screen.getByLabelText('Senha'), 'errada')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Credenciais inválidas')).toBeInTheDocument()
    expect(screen.queryByText('Página inicial')).not.toBeInTheDocument()
  })

  it('e-mail não verificado abre a verificação e o código libera o acesso', async () => {
    auth.login.mockResolvedValue({
      success: false,
      code: 'email_not_verified',
      email: 'jovem@exemplo.com',
      error: 'Verifique seu e-mail',
    })
    auth.verifyEmail.mockResolvedValue({ success: true, user: { id: 1 } })
    const user = userEvent.setup()
    renderWithHome(<LoginPage />, '/login')

    await user.type(screen.getByLabelText('Email'), 'jovem@exemplo.com')
    await user.type(screen.getByLabelText('Senha'), 'Senha-123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Verifique seu e-mail')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Código de verificação'), '123456')
    await user.click(screen.getByRole('button', { name: /confirmar código/i }))

    expect(auth.verifyEmail).toHaveBeenCalledWith('jovem@exemplo.com', '123456')
    expect(await screen.findByText('Página inicial')).toBeInTheDocument()
  })
})

describe('Login anônimo', () => {
  it('código válido reabre o espaço anônimo e navega para /home', async () => {
    auth.anonymousLogin.mockResolvedValue({
      success: true,
      user: { id: 2, is_anonymous: true, anonymous_alias: 'Raiz-ABCD1234' },
    })
    const user = userEvent.setup()
    renderWithHome(<LoginPage />, '/login')

    await user.click(screen.getByRole('button', { name: /entrar sem informar identidade/i }))
    await user.type(
      screen.getByLabelText('Código de recuperação anônimo'),
      'RF-AAAA-BBBB-CCCC-DDDD-EEEE',
    )
    await user.click(screen.getByRole('button', { name: /reabrir meu espaço anônimo/i }))

    expect(auth.anonymousLogin).toHaveBeenCalledWith('RF-AAAA-BBBB-CCCC-DDDD-EEEE')
    expect(await screen.findByText('Página inicial')).toBeInTheDocument()
  })

  it('código inválido mostra erro genérico e não navega', async () => {
    auth.anonymousLogin.mockResolvedValue({
      success: false,
      error: 'Código de recuperação inválido',
    })
    const user = userEvent.setup()
    renderWithHome(<LoginPage />, '/login')

    await user.click(screen.getByRole('button', { name: /entrar sem informar identidade/i }))
    await user.type(
      screen.getByLabelText('Código de recuperação anônimo'),
      'RF-0000-0000-0000-0000-0000',
    )
    await user.click(screen.getByRole('button', { name: /reabrir meu espaço anônimo/i }))

    expect(await screen.findByText('Código de recuperação inválido')).toBeInTheDocument()
    expect(screen.queryByText('Página inicial')).not.toBeInTheDocument()
  })
})

describe('EmailVerification', () => {
  it('mostra o código de recuperação uma vez e só continua após guardar', async () => {
    auth.verifyEmail.mockResolvedValue({
      success: true,
      user: { id: 2, is_anonymous: true },
      anonymousRecoveryCode: 'RF-AAAA-BBBB-CCCC-DDDD-EEEE',
    })
    const onVerified = vi.fn()
    const user = userEvent.setup()
    render(<EmailVerification email="jovem@exemplo.com" onVerified={onVerified} />)

    await user.type(screen.getByLabelText('Código de verificação'), '123456')
    await user.click(screen.getByRole('button', { name: /confirmar código/i }))

    expect(await screen.findByText('RF-AAAA-BBBB-CCCC-DDDD-EEEE')).toBeInTheDocument()
    expect(onVerified).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /guardei meu código/i }))
    expect(onVerified).toHaveBeenCalledWith({ id: 2, is_anonymous: true })
  })

  it('código inválido mostra erro; reenvio confirma sem revelar cadastro', async () => {
    auth.verifyEmail.mockResolvedValue({ success: false, error: 'Código inválido ou expirado' })
    auth.resendVerification.mockResolvedValue({ success: true })
    const onVerified = vi.fn()
    const user = userEvent.setup()
    render(<EmailVerification email="jovem@exemplo.com" onVerified={onVerified} />)

    await user.type(screen.getByLabelText('Código de verificação'), '000000')
    await user.click(screen.getByRole('button', { name: /confirmar código/i }))
    expect(await screen.findByText('Código inválido ou expirado')).toBeInTheDocument()
    expect(onVerified).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /reenviar código/i }))
    expect(auth.resendVerification).toHaveBeenCalledWith('jovem@exemplo.com')
    expect(
      await screen.findByText(/um novo código foi enviado/i),
    ).toBeInTheDocument()
  })
})

describe('RegisterPage', () => {
  it('cadastro de jovem exige verificação de e-mail antes de entrar', async () => {
    auth.register.mockResolvedValue({
      success: true,
      emailVerificationRequired: true,
      needsApproval: false,
    })
    const user = userEvent.setup()
    renderWithHome(<RegisterPage />, '/register')

    await user.click(screen.getByRole('button', { name: /jovem/i }))
    await user.click(screen.getByRole('button', { name: /continuar/i }))
    await user.click(screen.getByRole('button', { name: /continuar/i }))

    await user.type(screen.getByLabelText('Email'), 'jovem@exemplo.com')
    await user.type(screen.getByLabelText('Senha'), 'Senha-123')
    await user.type(screen.getByLabelText('Confirmar Senha'), 'Senha-123')
    await user.click(screen.getByRole('button', { name: /finalizar/i }))

    expect(auth.register).toHaveBeenCalledWith(
      expect.objectContaining({ user_type: 'young', email: 'jovem@exemplo.com' }),
    )
    // Sem sessão antes da verificação: cai na tela de código, não em /home.
    expect(await screen.findByText('Verifique seu e-mail')).toBeInTheDocument()
    expect(screen.queryByText('Página inicial')).not.toBeInTheDocument()
  })

  it('senhas diferentes são rejeitadas no cliente, sem chamar a API', async () => {
    const user = userEvent.setup()
    renderWithHome(<RegisterPage />, '/register')

    await user.click(screen.getByRole('button', { name: /jovem/i }))
    await user.click(screen.getByRole('button', { name: /continuar/i }))
    await user.click(screen.getByRole('button', { name: /continuar/i }))

    await user.type(screen.getByLabelText('Email'), 'jovem@exemplo.com')
    await user.type(screen.getByLabelText('Senha'), 'Senha-123')
    await user.type(screen.getByLabelText('Confirmar Senha'), 'Outra-456')
    await user.click(screen.getByRole('button', { name: /finalizar/i }))

    expect(await screen.findByText('As senhas não coincidem')).toBeInTheDocument()
    expect(auth.register).not.toHaveBeenCalled()
  })
})
