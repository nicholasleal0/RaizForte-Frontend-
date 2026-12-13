# Deploy do frontend (Etapa 4)

Publicação única: **o build é gerado no deploy, nunca commitado**.
`node_modules/` e `dist/` ficam fora do versionamento (`.gitignore`).

## Netlify (preview/produção)

Configuração esperada no painel do Netlify (ou `netlify.toml` futuro):

- Build command: `pnpm install --frozen-lockfile && pnpm build`
  (se o Netlify instalar as dependências automaticamente, basta
  `pnpm build` como build command)
- Publish directory: `dist`
- Variável de ambiente: `VITE_API_BASE_URL` com a URL pública da API,
  incluindo `/api` (ver `.env.example`). Sem ela, o build de produção
  usa `/api` relativo.
- SPA: redirect de todas as rotas para `/index.html` (regra
  `/* /index.html 200` em `public/_redirects` ou no painel), para o
  React Router funcionar em acesso direto.

## Reproduzir localmente (clone limpo)

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm test
pnpm lint
pnpm build   # gera dist/ localmente; não commitar
pnpm preview
```

## Limpeza única do histórico de arquivos rastreados

`node_modules/` e `dist/` foram commitados no passado (~33 MB
rastreados, segundo a auditoria). Para parar de rastrear **sem apagar
os arquivos locais**, uma única vez, numa branch de limpeza:

```bash
git rm -r --cached node_modules dist
git status --short   # conferir: só deleções de node_modules/ e dist/
git commit -m "chore: parar de versionar node_modules/ e dist/ (Etapa 4)"
```

Atenção: um push que só envia um snapshot dos arquivos atuais **não
apaga** arquivos rastreados no remoto. A remoção precisa ser um
commit de deleção como o acima (ou equivalente via API do GitHub
removendo cada arquivo). O histórico antigo continua contendo os
arquivos; reescrever histórico é outra decisão, fora desta etapa.

## CI (Etapa 7)

`.github/workflows/ci.yml` roda em push/PR: `pnpm install
--frozen-lockfile --ignore-scripts`, `pnpm test`, `pnpm lint` e
`pnpm build`. O `--ignore-scripts` é deliberado (nenhuma dependência
precisa de script de instalação); se isso mudar, documentar no PR.
