import { describe, expect, it } from 'vitest'
import {
  HABITOS_INICIAIS,
  adicionarHabito,
  alternarDiaEmTodos,
  alternarEm,
  chaveData,
  contagemPorDia,
  definirMeta,
  deslocarMes,
  diasDoMes,
  diasNoMes,
  ehBissexto,
  estatisticasHabito,
  frequenciaNaJanela,
  janelaUltimosDias,
  limparJanela,
  maiorSequencia,
  marcarDiaEmTodos,
  montarGradeMes,
  nivelIntensidade,
  percentualMeta,
  removerHabito,
  resumoSemana,
  sequenciaAtual,
  taxaUltimos30Dias,
  textoResumoSemana,
  ultimosDias,
  type Habito,
} from './habitos'

const HOJE = new Date(2026, 11, 15) // 15 dez 2026 (mês 11 = dezembro)

describe('datas', () => {
  it('formata a chave yyyy-mm-dd com zeros à esquerda', () => {
    expect(chaveData(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(chaveData(HOJE)).toBe('2026-12-15')
  })

  it('ultimosDias termina em hoje e respeita o tamanho', () => {
    const dias = ultimosDias(HOJE, 7)
    expect(dias).toHaveLength(7)
    expect(dias[dias.length - 1]).toBe('2026-12-15')
    expect(dias[0]).toBe('2026-12-09')
  })
})

describe('alternar, frequência e meta', () => {
  const habito: Habito = { id: 'x', nome: 'Teste', icone: '⭐', metaSemanal: 4, registros: {} }

  it('alterna o registro sem mutar o original', () => {
    const marcado = alternarEm([habito], 'x', '2026-12-15')[0]!
    expect(marcado.registros['2026-12-15']).toBe(true)
    expect(habito.registros['2026-12-15']).toBeUndefined()
    const desmarcado = alternarEm([marcado], 'x', '2026-12-15')[0]!
    expect(desmarcado.registros['2026-12-15']).toBeUndefined()
  })

  it('conta a frequência na janela e o percentual da meta', () => {
    const janela = ultimosDias(HOJE, 7)
    const comTres: Habito = {
      ...habito,
      registros: { [janela[4]!]: true, [janela[5]!]: true, [janela[6]!]: true },
    }
    expect(frequenciaNaJanela(comTres, janela)).toBe(3)
    expect(percentualMeta(comTres, janela)).toBe(75)
    expect(percentualMeta({ ...comTres, metaSemanal: 2 }, janela)).toBe(100)
  })
})

describe('sequência atual', () => {
  it('conta dias consecutivos terminando hoje', () => {
    const janela = ultimosDias(HOJE, 7)
    const habito: Habito = {
      id: 'x', nome: 'Teste', icone: '⭐', metaSemanal: 7,
      registros: { [janela[6]!]: true, [janela[5]!]: true, [janela[4]!]: true },
    }
    expect(sequenciaAtual(habito, HOJE)).toBe(3)
  })

  it('hoje ainda não marcado: sequência conta até ontem', () => {
    const janela = ultimosDias(HOJE, 7)
    const habito: Habito = {
      id: 'x', nome: 'Teste', icone: '⭐', metaSemanal: 7,
      registros: { [janela[5]!]: true, [janela[4]!]: true },
    }
    expect(sequenciaAtual(habito, HOJE)).toBe(2)
  })

  it('sem registros recientes, sequência é zero', () => {
    const habito: Habito = { id: 'x', nome: 'Teste', icone: '⭐', metaSemanal: 7, registros: {} }
    expect(sequenciaAtual(habito, HOJE)).toBe(0)
  })
})

describe('adicionar, remover e resumo', () => {
  it('adiciona com nome limpo e meta limitada a 1–7', () => {
    const nova = adicionarHabito(HABITOS_INICIAIS, '  Meditar  ', '🧘', 99, 'novo')
    expect(nova).toHaveLength(HABITOS_INICIAIS.length + 1)
    expect(nova[nova.length - 1]).toMatchObject({ nome: 'Meditar', metaSemanal: 7 })
    expect(adicionarHabito(HABITOS_INICIAIS, '   ', '⭐', 3, 'vazio')).toBe(HABITOS_INICIAIS)
  })

  it('remove por id e resume a semana', () => {
    const janela = ultimosDias(HOJE, 7)
    const um = alternarEm(HABITOS_INICIAIS, 'programar', '2026-12-15')
    expect(resumoSemana(um, janela)).toEqual({ marcados: 1, possiveis: HABITOS_INICIAIS.length * 7 })
    expect(removerHabito(um, 'programar')).toHaveLength(HABITOS_INICIAIS.length - 1)
  })
})

describe('recorde, meta editável e ações em massa', () => {
  it('maior sequência considera o histórico inteiro, com quebras', () => {
    const habito: Habito = {
      id: 'x', nome: 'Teste', icone: '⭐', metaSemanal: 7,
      registros: {
        '2026-12-01': true, '2026-12-02': true, '2026-12-03': true,
        '2026-12-10': true, '2026-12-11': true,
      },
    }
    expect(maiorSequencia(habito)).toBe(3)
    expect(maiorSequencia({ ...habito, registros: {} })).toBe(0)
  })

  it('definirMeta limita a 1–7 e não muta a lista original', () => {
    expect(definirMeta(HABITOS_INICIAIS, 'programar', 99)[2]!.metaSemanal).toBe(7)
    expect(definirMeta(HABITOS_INICIAIS, 'programar', 0)[2]!.metaSemanal).toBe(1)
    expect(HABITOS_INICIAIS[2]!.metaSemanal).toBe(6)
  })

  it('marcarDiaEmTodos marca hoje em todos e limparJanela só apaga a janela', () => {
    const marcados = marcarDiaEmTodos(HABITOS_INICIAIS, '2026-12-15')
    expect(marcados.every((h) => h.registros['2026-12-15'])).toBe(true)

    const comHistorico = marcarDiaEmTodos(marcados, '2026-11-01')
    const limpos = limparJanela(comHistorico, ultimosDias(HOJE, 7))
    expect(limpos.every((h) => !h.registros['2026-12-15'])).toBe(true)
    expect(limpos.every((h) => h.registros['2026-11-01'])).toBe(true)
  })
})

describe('mês, heatmap e texto de resumo', () => {
  it('diasDoMes cobre o mês inteiro, incluindo fevereiro bissexto', () => {
    const dezembro = diasDoMes(HOJE)
    expect(dezembro).toHaveLength(31)
    expect(dezembro[0]).toBe('2026-12-01')
    expect(dezembro[dezembro.length - 1]).toBe('2026-12-31')
    expect(diasDoMes(new Date(2028, 1, 10))).toHaveLength(29)
    expect(diasDoMes(new Date(2026, 1, 10))).toHaveLength(28)
  })

  it('contagemPorDia agrega os hábitos marcados em cada dia', () => {
    const dias = ['2026-12-14', '2026-12-15']
    const lista = marcarDiaEmTodos(HABITOS_INICIAIS, '2026-12-15')
    const contagem = contagemPorDia(lista, dias)
    expect(contagem).toEqual([
      { chave: '2026-12-14', total: 0 },
      { chave: '2026-12-15', total: HABITOS_INICIAIS.length },
    ])
  })

  it('nivelIntensidade vai de 0 a 4 conforme a fração marcada', () => {
    expect(nivelIntensidade(0, 6)).toBe(0)
    expect(nivelIntensidade(3, 0)).toBe(0)
    expect(nivelIntensidade(1, 6)).toBe(1)
    expect(nivelIntensidade(2, 6)).toBe(2)
    expect(nivelIntensidade(4, 6)).toBe(3)
    expect(nivelIntensidade(6, 6)).toBe(4)
  })

  it('textoResumoSemana traz cada hábito, o total e as sequências', () => {
    const janela = ultimosDias(HOJE, 7)
    const lista = marcarDiaEmTodos(HABITOS_INICIAIS, '2026-12-15')
    const texto = textoResumoSemana(lista, janela, HOJE)
    expect(texto).toContain('Hábitos da Semana')
    expect(texto).toContain('Estudar física: 1/5 (20%)')
    expect(texto).toContain('recorde 1 dia(s)')
    expect(texto).toContain('últimos 30 dias: 3% (1/30)')
    expect(texto).toContain(`Total: 6/${HABITOS_INICIAIS.length * 7}`)
  })
})

describe('grade do calendário mensal (montarGradeMes)', () => {
  it('fevereiro de ano comum tem 28 dias no mês, começando no domingo', () => {
    const grade = montarGradeMes(2026, 1) // fev/2026: 1º foi domingo
    const dentro = grade.filter((celula) => !celula.foraDoMes)
    expect(grade.length % 7).toBe(0)
    expect(dentro).toHaveLength(28)
    expect(dentro[0]).toMatchObject({ chave: '2026-02-01', dia: 1, diaSemana: 0, foraDoMes: false })
    expect(dentro[dentro.length - 1]?.chave).toBe('2026-02-28')
    // células consecutivas avançam o dia da semana 0–6 (domingo → sábado)
    grade.forEach((celula, i) => expect(celula.diaSemana).toBe(i % 7))
  })

  it('fevereiro bissexto tem 29 dias; regra de bissexto cobre 1900 (não) e 2000 (sim)', () => {
    expect(ehBissexto(2028)).toBe(true)
    expect(ehBissexto(2026)).toBe(false)
    expect(ehBissexto(1900)).toBe(false)
    expect(ehBissexto(2000)).toBe(true)
    const grade = montarGradeMes(2028, 1)
    expect(grade.filter((celula) => !celula.foraDoMes)).toHaveLength(29)
    expect(grade.find((celula) => celula.chave === '2028-02-29')).toMatchObject({
      dia: 29,
      foraDoMes: false,
    })
  })

  it('meses de 30 e 31 dias', () => {
    expect(diasNoMes(2026, 3)).toBe(30) // abril
    expect(montarGradeMes(2026, 3).filter((celula) => !celula.foraDoMes)).toHaveLength(30)
    expect(diasNoMes(2026, 0)).toBe(31) // janeiro
    expect(montarGradeMes(2026, 0).filter((celula) => !celula.foraDoMes)).toHaveLength(31)
  })

  it('células de fora do mês preenchem a primeira e a última semana', () => {
    const grade = montarGradeMes(2026, 11) // dez/2026: dia 1 foi terça (2)
    expect(grade.slice(0, 2).map((celula) => celula.chave)).toEqual(['2026-11-29', '2026-11-30'])
    expect(grade.slice(0, 2).every((celula) => celula.foraDoMes)).toBe(true)
    expect(grade[2]).toMatchObject({ chave: '2026-12-01', diaSemana: 2, foraDoMes: false })
    expect(grade[grade.length - 1]).toMatchObject({ chave: '2027-01-02', foraDoMes: true })
    expect(grade).toHaveLength(35)
  })

  it('virada de ano: deslocarMes e normalização (mês 12 = jan seguinte, mês −1 = dez anterior)', () => {
    expect(deslocarMes(2026, 11, 1)).toEqual({ ano: 2027, mes: 0 })
    expect(deslocarMes(2026, 0, -1)).toEqual({ ano: 2025, mes: 11 })
    expect(deslocarMes(2026, 5, 7)).toEqual({ ano: 2027, mes: 0 })
    expect(deslocarMes(2026, 5, -6)).toEqual({ ano: 2025, mes: 11 })
    expect(montarGradeMes(2026, 12)).toEqual(montarGradeMes(2027, 0))
    expect(montarGradeMes(2026, -1)).toEqual(montarGradeMes(2025, 11))
    expect(montarGradeMes(2027, 0)[0]).toMatchObject({ chave: '2026-12-27', foraDoMes: true })
  })
})

describe('janela por chave, taxa de 30 dias e estatísticas', () => {
  it('janelaUltimosDias atravessa mês, ano e fevereiro bissexto pela string local', () => {
    expect(janelaUltimosDias('2026-01-02', 3)).toEqual(['2025-12-31', '2026-01-01', '2026-01-02'])
    expect(janelaUltimosDias('2028-03-01', 3)).toEqual(['2028-02-28', '2028-02-29', '2028-03-01'])
    expect(janelaUltimosDias('2026-12-15', 30)[0]).toBe('2026-11-16')
    expect(janelaUltimosDias('2026-12-15', 30)).toHaveLength(30)
    expect(janelaUltimosDias('2026-12-15', 0)).toEqual([])
  })

  it('taxaUltimos30Dias conta só a janela inclusiva de 30 dias', () => {
    const chaveHoje = '2026-12-15' // janela: 2026-11-16 … 2026-12-15
    const habito: Habito = {
      id: 'x', nome: 'Teste', icone: '⭐', metaSemanal: 7,
      registros: {
        '2026-11-15': true, // fora da janela (dia anterior ao início)
        '2026-11-16': true, // primeiro dia da janela
        '2026-12-01': true,
        '2026-12-15': true, // hoje
      },
    }
    expect(taxaUltimos30Dias(habito, chaveHoje)).toEqual({ marcados: 3, dias: 30, percentual: 10 })
    expect(taxaUltimos30Dias({ ...habito, registros: {} }, chaveHoje)).toEqual({
      marcados: 0, dias: 30, percentual: 0,
    })
    const todos = Object.fromEntries(
      janelaUltimosDias(chaveHoje, 30).map((chave) => [chave, true]),
    ) as Record<string, true>
    expect(taxaUltimos30Dias({ ...habito, registros: todos }, chaveHoje).percentual).toBe(100)
  })

  it('estatisticasHabito traz sequência atual, recorde histórico e taxa de 30 dias', () => {
    const habito: Habito = {
      id: 'x', nome: 'Teste', icone: '⭐', metaSemanal: 7,
      registros: {
        '2026-11-01': true, '2026-11-02': true, '2026-11-03': true, '2026-11-04': true, // recorde de 4
        '2026-12-13': true, '2026-12-14': true, '2026-12-15': true, // sequência atual de 3
      },
    }
    expect(estatisticasHabito(habito, HOJE)).toEqual({
      sequenciaAtual: 3,
      melhorSequencia: 4,
      marcadosUltimos30Dias: 3,
      percentualUltimos30Dias: 10,
    })
  })

  it('alternarDiaEmTodos marca todos se faltar um e limpa todos se todos já marcaram', () => {
    const parcial: Habito[] = HABITOS_INICIAIS.map((h, i) =>
      i === 0 ? { ...h, registros: { '2026-12-10': true as const } } : h,
    )
    const marcados = alternarDiaEmTodos(parcial, '2026-12-10')
    expect(marcados.every((h) => h.registros['2026-12-10'])).toBe(true)
    expect(parcial[1]?.registros['2026-12-10']).toBeUndefined() // não muta a lista original

    const limpos = alternarDiaEmTodos(marcados, '2026-12-10')
    expect(limpos.every((h) => !h.registros['2026-12-10'])).toBe(true)

    const comOutroDia = alternarDiaEmTodos(marcados, '2026-12-09')
    expect(comOutroDia.every((h) => h.registros['2026-12-09'] && h.registros['2026-12-10'])).toBe(true)
  })
})
