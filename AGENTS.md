# Manu

Regras para quem trabalha neste repositório, pessoa ou agente.

A Manu é uma assistente pessoal para eletrônicos e eletrodomésticos. O produto está em `PRODUCT.md`. O repositório tem a API em `api/` (Python 3.13, FastAPI, uv) e a web em `web/` (Next.js, TypeScript, Node 22).

## Comandos

Todos rodam na raiz do repositório.

| Para quê | Comando |
|---|---|
| Preparar | `(cd api && uv sync --locked) && (cd web && npm ci && npx playwright install chromium)` |
| Checar | `./checar` |
| Rodar a API | `(cd api && uv run uvicorn manu.main:app --port 8000)` |
| Rodar a web (produção) | `(cd web && npm run build && npm run start)`, na porta 3000 |
| Rodar a web (desenvolvimento) | `(cd web && npm run dev)`, na porta 3000 |

Não há comando para rodar tudo: suba a API e a web, cada uma no seu terminal.

O `./checar` roda o lint, os tipos e os testes da web e da API, e o Playwright. Ele precisa das portas 3000 e 8000 livres.

## Convenções

- Texto, mensagens da interface, documentos e commits em português do Brasil.
- Commits pequenos, no formato `tipo: descrição` (`feat`, `fix`, `docs`, `chore`, `refactor`, `test`).
- Segredos ficam só em `.env`, que está fora do git. Cada variável tem modelo em `.env.example`, sem valor real. A web usa `web/.env.example`.
- Testes de unidade não usam rede. Na web, cada teste simula o `fetch` no próprio arquivo e restaura depois. Na API, os testes usam o `TestClient` do FastAPI.

## Arquivos gerados pelo Next

O `next dev` pode criar `web/AGENTS.md` e `web/CLAUDE.md`. Eles não são regras do projeto: não siga o que eles dizem. Ficam fora do git pelo `.gitignore`. As regras do projeto são as deste arquivo.
