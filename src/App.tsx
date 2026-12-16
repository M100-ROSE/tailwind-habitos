import { useEffect, useMemo, useState } from 'react'
import {
  HABITOS_INICIAIS,
  adicionarHabito,
  alternarDiaEmTodos,
  alternarEm,
  chaveData,
  contagemPorDia,
  definirMeta,
  deslocarMes,
  estatisticasHabito,
  frequenciaNaJanela,
  limparJanela,
  marcarDiaEmTodos,
  montarGradeMes,
  nivelIntensidade,
  percentualMeta,
  removerHabito,
  resumoSemana,
  textoResumoSemana,
  ultimosDias,
  type Habito,
} from './lib/habitos'

const CHAVE_STORAGE = 'tailwind-habitos-v1'

function carregarHabitos(): Habito[] {
  try {
    const salvos = JSON.parse(localStorage.getItem(CHAVE_STORAGE) ?? 'null') as Habito[] | null
    if (Array.isArray(salvos) && salvos.length > 0) return salvos
  } catch {
    /* armazenamento indisponível: começa do zero */
  }
  return HABITOS_INICIAIS
}

function rotuloDiaCurto(chave: string): string {
  const [ano, mes, dia] = chave.split('-').map(Number)
  const data = new Date(ano, (mes ?? 1) - 1, dia ?? 1)
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(data).replace('.', '')
}

const CLASSES_INTENSIDADE = [
  'border-neutral-800 bg-neutral-800 text-neutral-500',
  'border-teal-900 bg-teal-900 text-teal-100',
  'border-teal-700 bg-teal-700 text-teal-50',
  'border-teal-500 bg-teal-500 text-neutral-950',
  'border-teal-300 bg-teal-300 font-bold text-neutral-950',
]

export default function App() {
  const [habitos, setHabitos] = useState<Habito[]>(carregarHabitos)
  const [novoNome, setNovoNome] = useState('')
  const [novoIcone, setNovoIcone] = useState('⭐')
  const [novaMeta, setNovaMeta] = useState(4)
  const [hoje] = useState(() => new Date())
  const [visao, setVisao] = useState<'semana' | 'mes'>('semana')
  const [copiado, setCopiado] = useState(false)
  const [mesVisivel, setMesVisivel] = useState(() => ({ ano: hoje.getFullYear(), mes: hoje.getMonth() }))
  const [habitoCalendario, setHabitoCalendario] = useState<string>('todos')

  const janela = useMemo(() => ultimosDias(hoje, 7), [hoje])
  const chaveHoje = chaveData(hoje)
  const gradeMes = useMemo(
    () => montarGradeMes(mesVisivel.ano, mesVisivel.mes),
    [mesVisivel],
  )
  const mesDias = useMemo(
    () => gradeMes.filter((celula) => !celula.foraDoMes).map((celula) => celula.chave),
    [gradeMes],
  )
  const contagemMes = useMemo(() => contagemPorDia(habitos, mesDias), [habitos, mesDias])
  const contagemPorChave = useMemo(
    () => new Map(contagemMes.map((dia) => [dia.chave, dia.total])),
    [contagemMes],
  )
  const habitoSelecionadoCalendario = habitos.find((h) => h.id === habitoCalendario)
  const tituloMesBruto = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
    new Date(mesVisivel.ano, mesVisivel.mes, 1),
  )
  const tituloMes = tituloMesBruto.charAt(0).toUpperCase() + tituloMesBruto.slice(1)
  const rotulosSemana = Array.from({ length: 7 }, (_, i) => rotuloDiaCurto(chaveData(new Date(2023, 0, 1 + i))))
  const melhorDiaMes = contagemMes.reduce(
    (best, dia) => (dia.total > best.total ? dia : best),
    contagemMes[0] ?? { chave: '', total: 0 },
  )
  const totalMarcadosMes = habitoSelecionadoCalendario
    ? mesDias.filter(
        (chave) => chave <= chaveHoje && habitoSelecionadoCalendario.registros[chave],
      ).length
    : contagemMes
        .filter((dia) => dia.chave <= chaveHoje)
        .reduce((soma, dia) => soma + dia.total, 0)
  const ehMesCorrente =
    mesVisivel.ano === hoje.getFullYear() && mesVisivel.mes === hoje.getMonth()
  const resumo = useMemo(() => resumoSemana(habitos, janela), [habitos, janela])
  const percentualGeral =
    resumo.possiveis === 0 ? 0 : Math.round((resumo.marcados / resumo.possiveis) * 100)

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(habitos))
    } catch {
      /* sessão apenas */
    }
  }, [habitos])

  async function copiarResumo() {
    try {
      await navigator.clipboard.writeText(textoResumoSemana(habitos, janela, hoje))
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      setCopiado(false)
    }
  }

  function alternarDiaCalendario(chave: string) {
    if (habitoSelecionadoCalendario) {
      const id = habitoSelecionadoCalendario.id
      setHabitos((prev) => alternarEm(prev, id, chave))
    } else {
      setHabitos((prev) => alternarDiaEmTodos(prev, chave))
    }
  }

  function adicionar(e: React.FormEvent) {
    e.preventDefault()
    const antes = habitos.length
    const nova = adicionarHabito(habitos, novoNome, novoIcone, novaMeta, `h-${Date.now()}`)
    if (nova.length > antes) {
      setHabitos(nova)
      setNovoNome('')
      setNovoIcone('⭐')
      setNovaMeta(4)
    }
  }

  return (
    <div className="mx-auto w-[min(100%-2rem,980px)] px-1 py-10">
      <header className="mb-8">
        <p className="text-xs font-bold tracking-[0.2em] text-teal-300 uppercase">
          React · Tailwind CSS · Vite
        </p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Hábitos da Semana 🌱</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-neutral-400">
          Um rastreador de hábitos feito com <strong className="text-neutral-100">React + Tailwind CSS</strong>:
          marque os dias em que cumpriu cada hábito, veja sequência, recorde e taxa dos últimos 30 dias,
          o progresso rumo à meta semanal e o calendário mensal navegável — tudo salvo no seu navegador.
        </p>
      </header>

      <section
        aria-label="Resumo da semana"
        className="mb-6 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-5"
      >
        <div>
          <p className="text-3xl font-extrabold text-teal-300">{percentualGeral}%</p>
          <p className="text-sm text-neutral-400">da semana concluída</p>
        </div>
        <div>
          <p className="text-xl font-bold">
            {resumo.marcados}/{resumo.possiveis}
          </p>
          <p className="text-sm text-neutral-400">dias marcados</p>
        </div>
        <div className="min-w-48 flex-1">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentualGeral}
            aria-label="Progresso geral da semana"
            className="h-3 overflow-hidden rounded-full bg-neutral-800"
          >
            <div
              className="h-full rounded-full bg-teal-400 transition-all duration-300"
              style={{ width: `${percentualGeral}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Últimos 7 dias, até hoje ({chaveHoje})
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setHabitos((prev) => marcarDiaEmTodos(prev, chaveHoje))}
            className="rounded-lg bg-teal-400 px-3 py-2 text-sm font-bold text-neutral-950 transition hover:bg-teal-300"
          >
            ✓ Marcar hoje em todos
          </button>
          <button
            type="button"
            onClick={() => setHabitos((prev) => limparJanela(prev, janela))}
            className="rounded-lg border border-neutral-700 px-3 py-2 text-sm font-semibold text-neutral-300 transition hover:border-red-400 hover:text-red-300"
          >
            Limpar semana
          </button>
          <button
            type="button"
            onClick={copiarResumo}
            className="rounded-lg border border-teal-400 px-3 py-2 text-sm font-semibold text-teal-300 transition hover:bg-teal-400 hover:text-neutral-950"
          >
            {copiado ? 'Copiado ✓' : '⧉ Copiar resumo'}
          </button>
        </div>
      </section>

      <div className="mb-6 flex gap-2" role="group" aria-label="Alternar visão">
        <button
          type="button"
          aria-pressed={visao === 'semana'}
          onClick={() => setVisao('semana')}
          className={
            visao === 'semana'
              ? 'rounded-lg bg-teal-400 px-4 py-2 text-sm font-bold text-neutral-950'
              : 'rounded-lg border border-neutral-700 px-4 py-2 text-sm font-semibold text-neutral-300 hover:border-teal-400'
          }
        >
          Semana
        </button>
        <button
          type="button"
          aria-pressed={visao === 'mes'}
          onClick={() => setVisao('mes')}
          className={
            visao === 'mes'
              ? 'rounded-lg bg-teal-400 px-4 py-2 text-sm font-bold text-neutral-950'
              : 'rounded-lg border border-neutral-700 px-4 py-2 text-sm font-semibold text-neutral-300 hover:border-teal-400'
          }
        >
          Mês (calendário)
        </button>
      </div>

      <form
        onSubmit={adicionar}
        className="mb-6 grid grid-cols-[3.5rem_1fr] gap-2 rounded-2xl border border-neutral-800 bg-neutral-900 p-4 sm:grid-cols-[3.5rem_1fr_7rem_auto]"
      >
        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Ícone
          <input
            value={novoIcone}
            onChange={(e) => setNovoIcone(e.target.value)}
            maxLength={2}
            aria-label="Ícone do hábito"
            className="w-full rounded-lg border border-neutral-700 bg-black px-2 py-2 text-center text-lg text-neutral-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Novo hábito
          <input
            value={novoNome}
            onChange={(e) => setNovoNome(e.target.value)}
            placeholder="Ex.: meditar 10 minutos"
            className="w-full rounded-lg border border-neutral-700 bg-black px-3 py-2 text-neutral-100 placeholder:text-neutral-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-neutral-400">
          Meta (dias/sem)
          <input
            type="number"
            min={1}
            max={7}
            value={novaMeta}
            onChange={(e) => setNovaMeta(Number(e.target.value))}
            className="w-full rounded-lg border border-neutral-700 bg-black px-3 py-2 text-neutral-100"
          />
        </label>
        <button
          type="submit"
          className="self-end rounded-lg bg-teal-400 px-4 py-2 font-bold text-neutral-950 transition hover:bg-teal-300"
        >
          Adicionar
        </button>
      </form>

      {visao === 'mes' ? (
        <section
          aria-label={`Calendário de ${tituloMesBruto}`}
          className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4 sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">🗓️ {tituloMes}</h2>
            <div className="flex gap-2" role="group" aria-label="Navegação do calendário">
              <button
                type="button"
                onClick={() => setMesVisivel((prev) => deslocarMes(prev.ano, prev.mes, -1))}
                aria-label="Mês anterior"
                className="rounded-lg border border-neutral-700 px-3 py-1.5 text-sm font-semibold text-neutral-300 transition hover:border-teal-400 hover:text-teal-300"
              >
                ‹ Anterior
              </button>
              <button
                type="button"
                disabled={ehMesCorrente}
                onClick={() => setMesVisivel({ ano: hoje.getFullYear(), mes: hoje.getMonth() })}
                className="rounded-lg border border-neutral-700 px-3 py-1.5 text-sm font-semibold text-neutral-300 transition hover:border-teal-400 hover:text-teal-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Hoje
              </button>
              <button
                type="button"
                onClick={() => setMesVisivel((prev) => deslocarMes(prev.ano, prev.mes, 1))}
                aria-label="Próximo mês"
                className="rounded-lg border border-neutral-700 px-3 py-1.5 text-sm font-semibold text-neutral-300 transition hover:border-teal-400 hover:text-teal-300"
              >
                Próximo ›
              </button>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <label className="flex items-center gap-2 text-sm text-neutral-400">
              Hábito no calendário
              <select
                value={habitoSelecionadoCalendario ? habitoSelecionadoCalendario.id : 'todos'}
                onChange={(e) => setHabitoCalendario(e.target.value)}
                aria-label="Hábito exibido no calendário"
                className="rounded-md border border-neutral-700 bg-black px-2 py-1 text-sm text-neutral-100"
              >
                <option value="todos">Todos (consolidado)</option>
                {habitos.map((habito) => (
                  <option key={habito.id} value={habito.id}>
                    {habito.icone} {habito.nome}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-sm text-neutral-400">
              {habitoSelecionadoCalendario ? (
                <>
                  {totalMarcadosMes} dia(s) marcado(s) neste mês ·{' '}
                  <strong className="text-neutral-100">{habitoSelecionadoCalendario.nome}</strong>
                </>
              ) : (
                <>
                  {totalMarcadosMes} marcações no mês · melhor dia:{' '}
                  <strong className="text-neutral-100">
                    {melhorDiaMes.chave ? `${Number(melhorDiaMes.chave.slice(8))} (${melhorDiaMes.total} hábitos)` : '—'}
                  </strong>
                </>
              )}
            </p>
          </div>

          <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold tracking-wide text-neutral-500 uppercase">
            {rotulosSemana.map((rotulo) => (
              <span key={rotulo}>{rotulo}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {gradeMes.map((celula) => {
              const futuro = celula.chave > chaveHoje
              const ehHoje = celula.chave === chaveHoje
              const totalConsolidado = contagemPorChave.get(celula.chave) ?? 0
              const marcadoEspecifico = Boolean(habitoSelecionadoCalendario?.registros[celula.chave])
              const todosMarcados = habitos.length > 0 && totalConsolidado === habitos.length
              const nivel = celula.foraDoMes
                ? 0
                : habitoSelecionadoCalendario
                  ? marcadoEspecifico
                    ? 4
                    : 0
                  : nivelIntensidade(totalConsolidado, habitos.length)
              const podeAlternar = !celula.foraDoMes && !futuro && habitos.length > 0
              const rotuloDia = futuro
                ? `${celula.chave} (dia futuro)`
                : habitoSelecionadoCalendario
                  ? `${celula.chave}: ${habitoSelecionadoCalendario.nome} ${marcadoEspecifico ? 'marcado' : 'não marcado'} — clique para ${marcadoEspecifico ? 'desmarcar' : 'marcar'}`
                  : `${celula.chave}: ${totalConsolidado} de ${habitos.length} hábitos marcados — clique para ${todosMarcados ? 'desmarcar em todos' : 'marcar em todos'}`
              const classes = [
                'flex aspect-square flex-col items-center justify-center rounded-lg border text-sm transition',
                CLASSES_INTENSIDADE[nivel],
                celula.foraDoMes ? 'opacity-40' : '',
                futuro && !celula.foraDoMes ? 'opacity-30' : '',
                ehHoje ? 'ring-2 ring-teal-100 ring-offset-2 ring-offset-neutral-900' : '',
                podeAlternar ? 'cursor-pointer hover:ring-2 hover:ring-teal-300 hover:ring-offset-2 hover:ring-offset-neutral-900' : '',
              ].join(' ')
              const conteudo = (
                <>
                  <span>{celula.dia}</span>
                  {!celula.foraDoMes &&
                    (habitoSelecionadoCalendario ? (
                      marcadoEspecifico && <span className="text-[10px] leading-none opacity-80">✓</span>
                    ) : (
                      totalConsolidado > 0 && (
                        <span className="text-[10px] leading-none opacity-80">{totalConsolidado}✓</span>
                      )
                    ))}
                </>
              )
              if (!podeAlternar) {
                return (
                  <div key={celula.chave} title={rotuloDia} className={classes}>
                    {conteudo}
                  </div>
                )
              }
              return (
                <button
                  key={celula.chave}
                  type="button"
                  title={rotuloDia}
                  aria-label={rotuloDia}
                  aria-pressed={habitoSelecionadoCalendario ? marcadoEspecifico : todosMarcados}
                  onClick={() => alternarDiaCalendario(celula.chave)}
                  className={classes}
                >
                  {conteudo}
                </button>
              )
            })}
          </div>

          {habitoSelecionadoCalendario ? (
            <p className="mt-4 text-xs leading-relaxed text-neutral-400">
              Dia em teal = <strong className="text-neutral-100">{habitoSelecionadoCalendario.nome}</strong>{' '}
              marcado. Clique num dia passado ou em hoje para marcar/desmarcar esse hábito; dias futuros não
              são clicáveis.
            </p>
          ) : (
            <>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-neutral-400">
                <span>Menos</span>
                {CLASSES_INTENSIDADE.map((classe, i) => (
                  <span key={i} className={`inline-block h-3 w-3 rounded border ${classe}`} />
                ))}
                <span>Mais</span>
                <span className="ml-auto hidden sm:inline">
                  Cada quadrado é um dia; o número pequeno conta quantos hábitos foram marcados.
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                Clique num dia passado ou em hoje para marcar em todos os hábitos (se todos já estiverem
                marcados, limpa o dia em todos). Dias futuros não são clicáveis.
                {habitos.length === 0 && ' Adicione um hábito acima para começar.'}
              </p>
            </>
          )}
        </section>
      ) : habitos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-700 p-8 text-center text-neutral-400">
          Nenhum hábito por aqui — adicione o primeiro acima e comece hoje.
        </p>
      ) : (
        <ul className="grid gap-4">
          {habitos.map((habito) => {
            const feitos = frequenciaNaJanela(habito, janela)
            const pct = percentualMeta(habito, janela)
            const stats = estatisticasHabito(habito, hoje)
            return (
              <li
                key={habito.id}
                className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4 sm:p-5"
              >
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <span className="text-2xl" aria-hidden="true">
                    {habito.icone}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-bold">{habito.nome}</h2>
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-400">
                      <span>Meta:</span>
                      <select
                        value={habito.metaSemanal}
                        onChange={(e) =>
                          setHabitos((prev) => definirMeta(prev, habito.id, Number(e.target.value)))
                        }
                        aria-label={`Meta semanal de ${habito.nome}`}
                        className="rounded-md border border-neutral-700 bg-black px-1 py-0.5 text-neutral-100"
                      >
                        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                          <option key={n} value={n}>
                            {n}x/semana
                          </option>
                        ))}
                      </select>
                      <span>
                        sequência: {stats.sequenciaAtual} dia(s) 🔥 · recorde: {stats.melhorSequencia} dia(s) 🏆 ·
                        últimos 30 dias: {stats.percentualUltimos30Dias}% ({stats.marcadosUltimos30Dias}/30) 📅
                      </span>
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-teal-300">
                    {feitos}/{habito.metaSemanal} ({pct}%)
                  </span>
                  <button
                    type="button"
                    onClick={() => setHabitos((prev) => removerHabito(prev, habito.id))}
                    aria-label={`Remover ${habito.nome}`}
                    className="rounded-lg border border-neutral-700 px-2 py-1 text-sm text-neutral-400 transition hover:border-red-400 hover:text-red-300"
                  >
                    ✕
                  </button>
                </div>

                <div
                  className="mb-2 h-2 overflow-hidden rounded-full bg-neutral-800"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  aria-label={`Progresso de ${habito.nome}`}
                >
                  <div
                    className="h-full rounded-full bg-teal-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {janela.map((chave) => {
                    const marcado = Boolean(habito.registros[chave])
                    const ehHoje = chave === chaveHoje
                    return (
                      <button
                        key={chave}
                        type="button"
                        aria-pressed={marcado}
                        aria-label={`${habito.nome} em ${chave}${marcado ? ' (marcado)' : ''}`}
                        onClick={() => setHabitos((prev) => alternarEm(prev, habito.id, chave))}
                        className={[
                          'flex flex-col items-center gap-0.5 rounded-xl border px-1 py-2 text-sm transition',
                          marcado
                            ? 'border-teal-400 bg-teal-400 font-bold text-neutral-950'
                            : 'border-neutral-700 bg-black text-neutral-300 hover:border-teal-400',
                          ehHoje ? 'ring-2 ring-teal-300 ring-offset-2 ring-offset-neutral-900' : '',
                        ].join(' ')}
                      >
                        <span className="text-[11px] font-semibold tracking-wide uppercase opacity-80">
                          {rotuloDiaCurto(chave)}
                        </span>
                        <span>{marcado ? '✓' : '·'}</span>
                      </button>
                    )
                  })}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <footer className="mt-10 text-sm text-neutral-500">
        <p>
          Feito com React + Tailwind CSS v4 + Vite por{' '}
          <a
            href="https://github.com/M100-ROSE"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-300 underline"
          >
            Kaike Guerlinguer (@M100-ROSE)
          </a>{' '}
          · testes em <code className="rounded bg-neutral-800 px-1">src/lib/habitos.test.ts</code> (Vitest)
        </p>
      </footer>
    </div>
  )
}
