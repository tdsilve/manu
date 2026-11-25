---
paths:
  - web/components/**
  - web/lib/**
---

# Componentes cujo papel o nome não conta

- `chat.tsx`: a única página (`/`): estado do chat (carregando, erro, pronto), a barra de pergunta, que detecta o modelo citado e mostra o chip "Tirar aparelho", a tela inicial com o mascote e os exemplos, e a lista de respostas. `chat-message.tsx` desenha uma pergunta com sua resposta e as citações.
- `honesty.tsx`: o aviso de que, fora do manual, a Manu diz que não sabe.
- `manu.tsx` escolhe o mascote; `manu-3d.tsx` e `manu-sprite.tsx` são as duas versões (regras em `web-mascote.md`).
- `lib/manu-framing.ts`: enquadramento do mascote (`hero`, `compact`), compartilhado pelas duas versões.
- `theme-toggle.tsx`: o seletor de tema do cabeçalho. `lib/use-theme.ts` guarda a preferência (claro, escuro ou sistema) e marca o tema aplicado em `data-theme` no elemento raiz; `lib/theme.ts` tem os tipos, a chave gravada e o script que aplica o tema antes da primeira pintura.
- `lib/use-pointer.ts`: `useFinePointer` diz se o aparelho tem cursor.
- `lib/detection-flow.ts`: função pura que decide o que fazer com a detecção do modelo (perguntar, só escolher, ou pedir a escolha entre aparelhos).
- `lib/examples.ts`: exemplos reais de pergunta e resposta, copiados do manual.
