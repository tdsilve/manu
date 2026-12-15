# Manu

A Manu é uma assistente pessoal para eletrônicos e eletrodomésticos. O MVP começa com geladeiras. Cada aparelho salvo terá sua própria conversa.

A [estratégia do produto e o índice da descoberta](PRODUCT.md) registram as decisões da Etapa 01. O repositório contém a documentação, as referências visuais e o mascote. Ainda não há aplicação para instalar ou rodar.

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
