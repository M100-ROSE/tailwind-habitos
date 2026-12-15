export interface Habito {
  id: string
  nome: string
  icone: string
  /** Meta semanal: quantos dias por semana (1–7) */
  metaSemanal: number
  /** Chaves 'yyyy-mm-dd' marcadas */
  registros: Record<string, true>
}

export const HABITOS_INICIAIS: Habito[] = [
  { id: 'estudar-fisica', nome: 'Estudar física', icone: '⚛️', metaSemanal: 5, registros: {} },
  { id: 'ler-astronomia', nome: 'Ler sobre astronomia', icone: '🔭', metaSemanal: 4, registros: {} },
  { id: 'programar', nome: 'Programar algo novo', icone: '💻', metaSemanal: 6, registros: {} },
  { id: 'praticar-musica', nome: 'Praticar música', icone: '🎵', metaSemanal: 3, registros: {} },
  { id: 'exercicio', nome: 'Se exercitar', icone: '🏃', metaSemanal: 4, registros: {} },
  { id: 'dormir-cedo', nome: 'Dormir até 22h', icone: '🌙', metaSemanal: 5, registros: {} },
]

/** Chave 'yyyy-mm-dd' a partir de uma data local. */
export function chaveData(data: Date): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

/** Últimas `n` chaves de data terminando em `hoje` (inclusive), antigas → recentes. */
export function ultimosDias(hoje: Date, n: number): string[] {
  const dias: string[] = []
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - i)
    dias.push(chaveData(d))
  }
  return dias
}

/** Alterna o registro de um dia (sem mutar o hábito original). */
export function alternarRegistro(habito: Habito, chave: string): Habito {
  const registros = { ...habito.registros }
  if (registros[chave]) delete registros[chave]
  else registros[chave] = true
  return { ...habito, registros }
}

export function alternarEm(
  habitos: Habito[],
  id: string,
  chave: string,
): Habito[] {
  return habitos.map((h) => (h.id === id ? alternarRegistro(h, chave) : h))
}

/** Quantidade de dias marcados dentro da janela de datas informada. */
export function frequenciaNaJanela(habito: Habito, janela: string[]): number {
  return janela.filter((chave) => habito.registros[chave]).length
}

/** Percentual (0–100) da meta semanal atingido na janela. */
export function percentualMeta(habito: Habito, janela: string[]): number {
  if (habito.metaSemanal <= 0) return 0
  const feito = frequenciaNaJanela(habito, janela)
  return Math.min(100, Math.round((feito / habito.metaSemanal) * 100))
}

/**
 * Sequência atual: dias consecutivos marcados terminando hoje.
 * Se hoje ainda não foi marcado, conta a partir de ontem (a sequência não quebra antes do fim do dia).
 */
export function sequenciaAtual(habito: Habito, hoje: Date): number {
  let sequencia = 0
  const cursor = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  if (!habito.registros[chaveData(cursor)]) {
    cursor.setDate(cursor.getDate() - 1)
  }
  while (habito.registros[chaveData(cursor)]) {
    sequencia += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return sequencia
}

/** Adiciona um hábito personalizado (ignora nome vazio). */
export function adicionarHabito(
  habitos: Habito[],
  nome: string,
  icone: string,
  metaSemanal: number,
  id: string,
): Habito[] {
  const limpo = nome.trim()
  if (!limpo) return habitos
  const meta = Math.min(7, Math.max(1, Math.round(metaSemanal) || 1))
  return [...habitos, { id, nome: limpo, icone: icone.trim() || '⭐', metaSemanal: meta, registros: {} }]
}

export function removerHabito(habitos: Habito[], id: string): Habito[] {
  return habitos.filter((h) => h.id !== id)
}

/** Resumo geral da semana: marcados ÷ total possível de células. */
export function resumoSemana(habitos: Habito[], janela: string[]): { marcados: number; possiveis: number } {
  const possiveis = habitos.length * janela.length
  const marcados = habitos.reduce((soma, h) => soma + frequenciaNaJanela(h, janela), 0)
  return { marcados, possiveis }
}
