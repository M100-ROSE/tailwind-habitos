import { describe, expect, it } from 'vitest'
import {
  HABITOS_INICIAIS,
  adicionarHabito,
  alternarEm,
  chaveData,
  contagemPorDia,
  definirMeta,
  diasDoMes,
  frequenciaNaJanela,
  limparJanela,
  maiorSequencia,
  marcarDiaEmTodos,
  nivelIntensidade,
  percentualMeta,
  removerHabito,
  resumoSemana,
  sequenciaAtual,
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
    expect(texto).toContain(`Total: 6/${HABITOS_INICIAIS.length * 7}`)
  })
})
