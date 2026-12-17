# Manu

A Manu é uma assistente pessoal para eletrônicos e eletrodomésticos. O MVP começa com geladeiras. Cada aparelho salvo terá sua própria conversa.

A [estratégia do produto e o índice da descoberta](PRODUCT.md) registram as decisões da Etapa 01. O repositório contém a documentação, as referências visuais, o mascote e o esqueleto da aplicação: a API em `api/` (Python e FastAPI) e a web em `web/` (Next.js). Por enquanto, a aplicação só mostra se a API está no ar.

## Preparar, checar e rodar

Você precisa de:

- [uv](https://docs.astral.sh/uv/), que instala o Python 3.13 de `api/.python-version`;
- Node.js 22, a versão de `.nvmrc`.

Todos os comandos rodam na raiz do repositório.

### Preparar

Instala as dependências da API e da web e o navegador dos testes de ponta a ponta:

```bash
(cd api && uv sync --locked) && (cd web && npm ci && npx playwright install chromium)
```

A web lê o endereço da API em `MANU_API_URL`. Sem ela, usa `http://localhost:8000`. O modelo está em `web/.env.example`.

### Checar

Roda o lint, os tipos e os testes da web e da API, e os testes de ponta a ponta:

```bash
./checar
```

A checagem sobe a API na porta 8000 e a web na 3000. Se uma delas estiver ocupada, ela para e diz qual. Desligue o que estiver na porta e rode de novo.

### Rodar

Não há comando único: suba a API e a web, cada uma no seu terminal.

API, na porta 8000:

```bash
(cd api && uv run uvicorn manu.main:app --port 8000)
```

Web em modo de produção, na porta 3000:

```bash
(cd web && npm run build && npm run start)
```

Web em modo de desenvolvimento, na porta 3000:

```bash
(cd web && npm run dev)
```

Abra http://localhost:3000. O modo de desenvolvimento pode criar `web/AGENTS.md` e `web/CLAUDE.md`. Eles ficam fora do git e não são regras do projeto.

## Referências visuais da versão anterior

- [DESIGN.md](DESIGN.md): sistema visual (cores, tipografia, componentes, logo), com os dados complementares em [design.json](.impeccable/design.json)
- [Descrição das telas antigas](.impeccable/surfaces/web-app-page-tsx.md). Ela cita caminhos do front antigo (`web/...`), que não estão mais no projeto.
- `design/visual/`: o código visual do front antigo, guardado como referência. Tem as cores e variáveis em [globals.css](design/visual/globals.css), as [fontes](design/visual/fonts.ts), o [logo em texto](design/visual/wordmark.tsx), os [ícones](design/visual/icons.tsx), o [ícone de app](design/visual/apple-icon.tsx) e a [imagem de compartilhamento](design/visual/opengraph-image.tsx).

## Mascote

Tudo fica em `design/mascote/`:

- [Imagem inteira](design/mascote/full.png), as camadas em `.webp`, as [posições das camadas](design/mascote/manifest.json) e o [ícone](design/mascote/icon.svg)
- [Regras do mascote](design/mascote/regras.md): quando usar o 3D e quando usar as imagens
- `design/mascote/codigo/`: o código do mascote no front antigo. Inclui o [3D em Three.js](design/mascote/codigo/manu-3d.tsx), a [versão em imagens](design/mascote/codigo/manu-sprite.tsx), o [componente que escolhe entre os dois](design/mascote/codigo/manu.tsx), o [enquadramento comum](design/mascote/codigo/manu-framing.ts) e a [detecção do tipo de ponteiro](design/mascote/codigo/use-pointer.ts).

O código de `design/visual/` e `design/mascote/codigo/` ainda importa caminhos do front antigo (`@/lib/...`), então não roda sozinho. Ele serve de ponto de partida para a versão nova.

## Versões anteriores

O que saiu continua no histórico do Git:

- `4f80084`: a versão completa, com API, manuais, front e documentos
- `3de1b4c`: o primeiro recomeço, que ainda tinha a explicação do produto (`PRODUCT.md`, `CONTEXT.md`), os documentos em `docs/` e o front em `arquivo/web/`

```bash
git show 3de1b4c:PRODUCT.md
```

```bash
git worktree add ../manu-anterior 4f80084
```
