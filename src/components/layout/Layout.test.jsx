import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAuth } from '../../contexts/AuthContext'
import Layout from './Layout'

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const auth = {
  user: null,
  loading: false,
  logout: vi.fn(),
  API_BASE: 'http://localhost:5001/api',
  apiFetch: vi.fn(),
  checkAuth: vi.fn(),
}

function renderLayout() {
  return render(
    <MemoryRouter initialEntries={['/home']}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route path="home" element={<div>Área da plataforma</div>} />
        </Route>
        <Route path="/login" element={<div>Tela de login</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  useAuth.mockReturnValue(auth)
})

describe('Layout — barreira do mentor pendente', () => {
  it('mentor não aprovado vê "Aguardando aprovação" e não acessa a área', async () => {
    auth.user = {
      user_type: 'mentor',
      mentor_profile: { is_approved: false },
    }
    const user = userEvent.setup()
    renderLayout()

    expect(screen.getByText('Aguardando aprovação')).toBeInTheDocument()
    expect(screen.queryByText('Área da plataforma')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /sair/i }))
    expect(auth.logout).toHaveBeenCalled()
  })

  it('mentor aprovado acessa a área da plataforma', () => {
    auth.user = {
      user_type: 'mentor',
      mentor_profile: { is_approved: true },
    }
    renderLayout()

    expect(screen.getByText('Área da plataforma')).toBeInTheDocument()
    expect(screen.queryByText('Aguardando aprovação')).not.toBeInTheDocument()
  })

  it('jovem verificado acessa a área; sem sessão vai para o login', () => {
    auth.user = { user_type: 'young' }
    const { unmount } = renderLayout()
    expect(screen.getByText('Área da plataforma')).toBeInTheDocument()
    unmount()

    auth.user = null
    renderLayout()
    expect(screen.getByText('Tela de login')).toBeInTheDocument()
  })
})
