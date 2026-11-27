# Manu

A Manu é um projeto de portfólio: uma assistente para dúvidas sobre eletrodomésticos, pensada para responder só com o manual oficial do fabricante, citando a página, e para dizer que não sabe quando o manual não traz a resposta.

**O projeto recomeçou do zero.** Hoje não há aplicação para instalar ou rodar: ficaram a explicação do produto, o design, as decisões antigas e o front arquivado.

> Os documentos e o front arquivado descrevem a versão anterior. Eles citam arquivos que mudaram de lugar (`web/` agora é `arquivo/web/`) ou que não estão mais no projeto (como `api/` e `.claude/`).

## Documentos

- Produto: [PRODUCT.md](PRODUCT.md) e [termos do domínio](CONTEXT.md)
- Planejamento anterior: [roadmap](docs/roadmap.md) e [escopo](docs/scope/scope.md)
- Decisões de arquitetura:
  - [0006: manuais versionados no repositório](docs/adr/0006-manuais-versionados-no-repositorio.md)
  - [0007: busca de manual só como alternativa](docs/adr/0007-busca-de-manual-apenas-como-fallback.md)
  - [0008: embeddings e base hospedados no deploy](docs/adr/0008-embeddings-e-base-hospedados-no-deploy.md)
- Specs antigas:
  - [0001: produto selecionado por código](docs/specs/0001-produto-selecionado-por-codigo.md)
  - [0002: correspondência por prefixo](docs/specs/0002-correspondencia-por-prefixo.md)
  - [0003: modelo sem manual registrado](docs/specs/0003-modelo-sem-manual-registrado.md)
  - [0004: busca sem o código e avaliação com produto](docs/specs/0004-busca-sem-o-codigo-e-avaliacao-com-produto.md)

## Design

- [DESIGN.md](DESIGN.md): sistema visual, com os dados complementares em [design.json](.impeccable/design.json)
- [Descrição das telas](.impeccable/surfaces/web-app-page-tsx.md)
- Mascote, em `design/mascote/`: [imagem inteira](design/mascote/full.png), as camadas em `.webp`, as [posições das camadas](design/mascote/manifest.json) e o [ícone](design/mascote/icon.svg)

## Front arquivado

O front anterior está em `arquivo/web/`, guardado para consulta. Comece pela [página principal](arquivo/web/app/page.tsx) e pelas [regras do mascote](arquivo/web/regras-do-mascote.md). A API que ele chamava não está mais no projeto.

## Versão anterior

Tudo o que saiu continua no histórico do Git, no commit `4f80084`:

```bash
git ls-tree -r --name-only 4f80084         # lista os arquivos
git show 4f80084:README.md                 # mostra um arquivo
git worktree add ../manu-anterior 4f80084  # abre a versão completa em outra pasta
```
