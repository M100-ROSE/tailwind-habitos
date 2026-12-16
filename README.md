# Hábitos da Semana — React + Tailwind CSS · M-1000

Um rastreador de hábitos feito com **React + TypeScript + Tailwind CSS v4 + Vite**, parte do portfólio de [Kaike Guerlinguer (@M100-ROSE)](https://github.com/M100-ROSE). Depois dos projetos com CSS tradicional, este explora o **Tailwind CSS**: utilitários direto no JSX, tema via `@theme`, plugin oficial do Vite (`@tailwindcss/vite`) e layout responsivo sem nenhum arquivo de CSS manual de componente.

## O que dá para fazer

- **Marcar/desmarcar** os últimos 7 dias de cada hábito com um clique (hoje destacado).
- Ver **progresso rumo à meta semanal** (dias/semana) e **sequência atual** 🔥 de cada hábito.
- **Recorde pessoal** 🏆: maior sequência de dias consecutivos de cada hábito ao longo de todo o histórico.
- **Taxa dos últimos 30 dias** 📅: percentual de conclusão de cada hábito na janela inclusiva de 30 dias terminando hoje (ex.: `67% (20/30)`); sequência atual, recorde e taxa também entram no resumo copiado.
- **Editar a meta** de qualquer hábito na hora (seletor de 1–7 dias/semana), sem recriar o hábito.
- **Ações rápidas**: “Marcar hoje em todos” e “Limpar semana” (apaga só os últimos 7 dias, mantém o histórico).
- **Visão mensal (calendário)** 🗓️: alterna para o calendário do mês — com **navegação mês anterior/próximo e botão “Hoje”** — em que cada dia é colorido pela quantidade de hábitos marcados (5 níveis de intensidade, com legenda e tooltip), além do total do mês e do melhor dia. Dá para escolher **um hábito específico** no calendário ou ver o **consolidado de todos**. Clicar num dia passado/hoje **alterna a marcação** (consolidado: marca em todos, ou limpa o dia se todos já marcaram; por hábito: marca só aquele hábito); dias futuros não são clicáveis. As células de outros meses (início/fim da grade) aparecem apagadas.
- **Copiar resumo**: botão que copia um resumo em texto da semana (cada hábito com feitos/meta, sequência e total) para colar em qualquer lugar.
- **Resumo geral da semana** com percentual concluído e barra de progresso acessível (`role="progressbar"`).
- **Adicionar hábitos** personalizados (ícone, nome e meta) e **remover** os que não servem mais.
- Tudo **persistido no `localStorage`** — os hábitos e marcações voltam na próxima visita.

## Novidades

- **Calendário mensal navegável e clicável**: grade do mês (semanas começando no domingo, com células de fora do mês) gerada pela função pura `montarGradeMes(ano, mes)` — cada célula traz `chave` local `AAAA-MM-DD`, `dia`, `diaSemana` (0 = domingo) e `foraDoMes`. Navegação com `deslocarMes` (virada de ano coberta por teste) e botão “Hoje”. No modo consolidado o clique marca/limpa o dia em todos os hábitos (`alternarDiaEmTodos`); escolhendo um hábito no seletor, o clique alterna só aquele hábito. Dias futuros não são clicáveis.
- **Estatísticas por hábito**: além da sequência atual (🔥) e do recorde histórico (🏆, maior sequência de todo o histórico), cada hábito agora mostra a **taxa de conclusão dos últimos 30 dias** 📅 — tudo via função pura `estatisticasHabito` / `taxaUltimos30Dias`, e o resumo copiado inclui recorde e taxa de 30 dias.
- **Datas locais sem deslocamento de fuso**: “hoje” é tratado como string local `AAAA-MM-DD` (`janelaUltimosDias`), construindo datas com componentes locais — nunca `toISOString()`/UTC, que poderia mostrar o dia anterior/conforme o fuso.
- **Mais testes (Vitest)**: grade de meses com 28/30/31 dias, fevereiro bissexto (incl. regra 1900/2000), virada de ano na navegação/normalização do mês, janela de 30 dias atravessando mês/ano/bissexto, taxa de 30 dias e o toggle consolidado do calendário.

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
