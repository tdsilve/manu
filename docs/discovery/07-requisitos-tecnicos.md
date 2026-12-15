# 07 · Requisitos técnicos

## Experiência web

- Priorizar celular e adaptar a composição para tablet e desktop. Testar larguras de 320, 390, 430, 768, 1280, 1440 e 1920 px ou mais. São referências de teste, sem impor pontos de quebra.
- Começar com tema claro e tokens preparados para temas futuros.
- Meta de acessibilidade WCAG 2.2 AA. Testar contraste, teclado, foco, leitores de tela, ampliação, redução de movimento, textos alternativos e legendas ou equivalentes para vídeos. Preferir áreas de toque de pelo menos 44 × 44 px. Oferecer identificação manual.
- Carregar imagens progressivamente e vídeos sob demanda, sem reprodução automática. Usar prévia, descrição, origem e incorporação quando disponível. Vídeos podem ter áudio original. A Manu não gera respostas por voz.
- Mostrar andamento da pesquisa. Exibir texto progressivamente apenas quando verificado. Preservar a pergunta após falha e oferecer nova tentativa.
- Manter a interface funcional sem mascote. Prever versão leve e evitar carregar 3D em dispositivos de toque conforme a referência atual.

## Conhecimento e evidência

Combinar documentação processada previamente com consultas complementares a fontes oficiais. Registrar a associação entre fonte, modelo e afirmação. Priorizar confiabilidade mesmo quando a consulta levar mais tempo.

Usar manuais, catálogos, suporte, páginas e canais oficiais dos fabricantes e assistências identificadas por eles. No MVP, indicar compra por link oficial. Lojas, fóruns, criadores independentes e conhecimento sem fonte da IA não fundamentam afirmações técnicas.

| Evidência | Comportamento |
| --- | --- |
| Confirmada | Responder com referências acessíveis |
| Parcial | Delimitar o que foi confirmado e o que falta |
| Modelo ambíguo | Pedir esclarecimento ou correção |
| Ausente | Admitir a lacuna e oferecer caminho oficial |

A foto serve para extrair fabricante e modelo e consultar o catálogo. Confirmar o resultado com a pessoa antes de usá-lo ou salvá-lo. Nunca inferir compatibilidade por semelhança.

## Conta e dados

Acesso por Google ou código enviado por e-mail. Consultas avulsas dispensam conta. Na conta, guardar e-mail, nome opcional, aparelhos, apelidos e histórico por aparelho. Não guardar a foto original após processamento, número de série, endereço, telefone ou nota fiscal.

Permitir consultar dados armazenados, editar apelido, corrigir modelo, limpar histórico, excluir aparelho e excluir conta com seus dados. Antes do lançamento, definir prazos e propagação da exclusão e verificar a retenção em serviços externos, inclusive para imagens e conversas de visitantes.

## Arquitetura candidata

| Camada | Opções propostas |
| --- | --- |
| Interface | Next.js, React, TypeScript |
| Design e componentes | Figma, Tailwind CSS, variáveis CSS, Radix UI, Storybook |
| Mascote | Three.js e WebP |
| API e conhecimento | Python, FastAPI, PostgreSQL e pgvector |
| Conta e IA | Supabase Auth e API multimodal |
| Testes | Vitest e Playwright |

Validar a arquitetura antes da implementação. Provedor de IA, infraestrutura, hospedagem e teto de gastos permanecem em aberto. Priorizar recursos gratuitos e aceitar pequenos custos com limites de consumo e monitoramento antes da abertura pública.
