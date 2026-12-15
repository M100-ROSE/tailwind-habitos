import { describe, expect, it } from 'vitest'
import {
  HABITOS_INICIAIS,
  adicionarHabito,
  alternarEm,
  chaveData,
  frequenciaNaJanela,
  percentualMeta,
  removerHabito,
  resumoSemana,
  sequenciaAtual,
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
