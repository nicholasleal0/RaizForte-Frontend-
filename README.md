# Raiz Forte — Frontend

Interface React/Vite da plataforma **Projeto Raiz Forte** (mentoria
cristã de jovens, com anonimato por padrão para mentorados). Consome a
API do repositório `RaizForte-Backend-` (Flask, porta 5001 em
desenvolvimento); este app roda na porta **5173** em desenvolvimento.

> Estado honesto (dez/2026): contas, verificação de e-mail, barreira
> do mentor pendente, perfil, acolhimento, acesso/pareamento e admin
> funcionam contra a API. **Chat e Live são placeholders** ("em
> desenvolvimento", sem backend) e **não há feed**. As Etapas 3–7 do
> plano de correção foram implementadas e testadas **localmente** e
> aguardam push/PR — o que está no GitHub hoje é até a Etapa 2.

## Rodar local (frontend + backend juntos)

Pré-requisitos: Node 22+, pnpm 10 (versão fixada no `packageManager`
do `package.json`) e o backend rodando (ver README dele).

```bash
# Terminal 1 — backend (no outro repositório): porta 5001
cd RaizForte-Backend- && FLASK_ENV=development python src/main.py

# Terminal 2 — frontend: porta 5173
cd RaizForte-Frontend-
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev   # http://localhost:5173
```

Sem configuração, em desenvolvimento o app chama
`http://localhost:5001/api`. Para apontar para outra API, copie
`.env.example` para `.env` e ajuste `VITE_API_BASE_URL` (incluindo o
`/api` no final). Em build de produção sem a variável, usa `/api`
relativo ao domínio.

## Comandos

```bash
pnpm dev       # Vite em http://localhost:5173
pnpm test      # Vitest + Testing Library (fluxos críticos)
pnpm lint      # ESLint (0 erros; 8 warnings antigos de Fast Refresh)
pnpm build     # gera dist/ (nunca commitar)
pnpm preview   # serve o build localmente
```

Os testes (`src/**/*.test.jsx`) cobrem login, cadastro, verificação
de e-mail e a barreira "aguardando aprovação" do mentor, com
`AuthContext`/API mockados. O CI (`.github/workflows/ci.yml`) roda
install com lockfile congelado, testes, lint e build a cada push/PR.
O install usa `--ignore-scripts` de propósito: nenhuma dependência
precisa de script de instalação para testar/buildar.

## O que existe hoje

- `/login` e `/register`: cadastro em 3 etapas (jovem anônimo por
  padrão; mentor com perfil + nichos), **verificação de e-mail
  obrigatória** antes de qualquer sessão, código só por e-mail.
- Mentor não aprovado cai na tela "Aguardando aprovação" e não acessa
  nenhuma área até o admin aprovar (a barreira também é do backend).
- `/home`, `/profile` (nome de exibição, exposição voluntária de
  identidade, troca de senha), `/support` (Central de Acolhimento),
  `/access-requests` e `/pairing` (acesso mínimo e pareamento).
- `/admin` (só admin): mentores pendentes, usuários, admins, logs e
  "visualizar como" jovem/mentor com banner para voltar — o papel
  real do admin nunca muda.
- `/chat` e `/live/:roomName`: **placeholders**, sem funcionalidade.
  Não há feed de conteúdo.

Sessão por cookie `HttpOnly` do backend; toda mutação leva
`X-CSRF-Token` obtido de `GET /api/security/csrf` (ver `apiFetch` em
`src/contexts/AuthContext.jsx`, que renova o token quando a sessão
muda). Nenhum segredo fica no frontend: variáveis `VITE_*` são
públicas por definição.

## Deploy

Ver [`docs/DEPLOY.md`](docs/DEPLOY.md): publicação única por build no
deploy (Netlify: `pnpm build`, publish `dist`, `VITE_API_BASE_URL`
pública, redirect de SPA), reprodução em clone limpo e a limpeza
única de `node_modules/`/`dist/` rastreados no passado.

## Etapas do plano de correção

- Etapas 0–2: concluídas e mergeadas no GitHub.
- Etapas 3–7 (vazamento de código, limpeza de artefatos, admin/
  validação, base de produção, docs/testes/CI): implementadas e
  testadas **localmente**, aguardando aprovação para push/PR/merge.
  Até lá, este README descreve o código local, não o do GitHub.
