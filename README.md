# Hábitos da Semana — React + Tailwind CSS · M-1000

Um rastreador de hábitos feito com **React + TypeScript + Tailwind CSS v4 + Vite**, parte do portfólio de [Kaike Guerlinguer (@M100-ROSE)](https://github.com/M100-ROSE). Depois dos projetos com CSS tradicional, este explora o **Tailwind CSS**: utilitários direto no JSX, tema via `@theme`, plugin oficial do Vite (`@tailwindcss/vite`) e layout responsivo sem nenhum arquivo de CSS manual de componente.

## O que dá para fazer

- **Marcar/desmarcar** os últimos 7 dias de cada hábito com um clique (hoje destacado).
- Ver **progresso rumo à meta semanal** (dias/semana) e **sequência atual** 🔥 de cada hábito.
- **Recorde pessoal** 🏆: maior sequência de dias consecutivos de cada hábito ao longo de todo o histórico.
- **Editar a meta** de qualquer hábito na hora (seletor de 1–7 dias/semana), sem recriar o hábito.
- **Ações rápidas**: “Marcar hoje em todos” e “Limpar semana” (apaga só os últimos 7 dias, mantém o histórico).
- **Visão mensal (heatmap)** 🗓️: alterna para um calendário do mês em que cada dia é colorido pela quantidade de hábitos marcados (5 níveis de intensidade, com legenda e tooltip) — além do total do mês e do melhor dia.
- **Copiar resumo**: botão que copia um resumo em texto da semana (cada hábito com feitos/meta, sequência e total) para colar em qualquer lugar.
- **Resumo geral da semana** com percentual concluído e barra de progresso acessível (`role="progressbar"`).
- **Adicionar hábitos** personalizados (ícone, nome e meta) e **remover** os que não servem mais.
- Tudo **persistido no `localStorage`** — os hábitos e marcações voltam na próxima visita.

## Tecnologias

- **React 19** + **TypeScript**
- **Tailwind CSS v4** (`@import "tailwindcss"`, `@theme`, plugin `@tailwindcss/vite`)
- **Vite** (`base: './'` para GitHub Pages)
- **Vitest** nos testes da lógica pura de hábitos/sequências (`src/lib/habitos.ts`)
- **GitHub Actions** (testes + build + deploy no GitHub Pages a cada push na `main`)

## Como rodar

```bash
npm install
npm run dev     # desenvolvimento
npm test        # testes (Vitest)
npm run lint    # oxlint
npm run build   # build de produção em dist/
```

## Estrutura

```
src/
  lib/habitos.ts        # lógica pura: datas, registros, frequência, sequência, metas
  lib/habitos.test.ts   # testes Vitest
  App.tsx               # interface Tailwind: grade semanal, metas e formulário
  main.tsx / index.css  # (@import "tailwindcss" + @theme)
```
