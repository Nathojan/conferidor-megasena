export type JogoId = 'megasena' | 'quina' | 'lotofacil' | 'lotomania' | 'timemania' | 'duplasena' | 'diadesorte'

export type Faixa = { acertos: number; nome: string }

export type Jogo = {
  id: JogoId
  slug: string
  nome: string
  min: number
  max: number
  universoMin: number
  universoMax: number
  sorteia: number
  faixas: Faixa[]
  detalhe: string
}

function faixasPorAcerto(qtd: number, minimo: number): Faixa[] {
  const faixas: Faixa[] = []
  for (let n = qtd; n >= minimo; n--) faixas.push({ acertos: n, nome: `${n} acertos` })
  return faixas
}

export const JOGOS: Record<JogoId, Jogo> = {
  megasena: {
    id: 'megasena',
    slug: 'megasena',
    nome: 'Mega-Sena',
    min: 6,
    max: 20,
    universoMin: 1,
    universoMax: 60,
    sorteia: 6,
    faixas: [
      { acertos: 6, nome: 'Sena' },
      { acertos: 5, nome: 'Quina' },
      { acertos: 4, nome: 'Quadra' },
    ],
    detalhe: '6 a 20 dezenas · sorteia 6 · vale também para a Mega da Virada',
  },
  quina: {
    id: 'quina',
    slug: 'quina',
    nome: 'Quina',
    min: 5,
    max: 15,
    universoMin: 1,
    universoMax: 80,
    sorteia: 5,
    faixas: [
      { acertos: 5, nome: 'Quina' },
      { acertos: 4, nome: 'Quadra' },
      { acertos: 3, nome: 'Terno' },
      { acertos: 2, nome: 'Duque' },
    ],
    detalhe: '5 a 15 dezenas · sorteia 5',
  },
  lotofacil: {
    id: 'lotofacil',
    slug: 'lotofacil',
    nome: 'Lotofácil',
    min: 15,
    max: 20,
    universoMin: 1,
    universoMax: 25,
    sorteia: 15,
    faixas: faixasPorAcerto(15, 11),
    detalhe: '15 a 20 dezenas · sorteia 15',
  },
  lotomania: {
    id: 'lotomania',
    slug: 'lotomania',
    nome: 'Lotomania',
    min: 50,
    max: 50,
    universoMin: 0,
    universoMax: 99,
    sorteia: 20,
    faixas: faixasPorAcerto(20, 15),
    detalhe: 'marque 50 dezenas de 00 a 99 · sorteia 20',
  },
  timemania: {
    id: 'timemania',
    slug: 'timemania',
    nome: 'Timemania',
    min: 10,
    max: 10,
    universoMin: 1,
    universoMax: 80,
    sorteia: 7,
    faixas: faixasPorAcerto(7, 3),
    detalhe: '10 dezenas · sorteia 7 (time do coração não é conferido)',
  },
  duplasena: {
    id: 'duplasena',
    slug: 'duplasena',
    nome: 'Dupla Sena',
    min: 6,
    max: 15,
    universoMin: 1,
    universoMax: 50,
    sorteia: 6,
    faixas: [
      { acertos: 6, nome: 'Sena' },
      { acertos: 5, nome: 'Quina' },
      { acertos: 4, nome: 'Quadra' },
      { acertos: 3, nome: 'Terno' },
    ],
    detalhe: '6 a 15 dezenas · sorteia 6 (confere o 1º sorteio)',
  },
  diadesorte: {
    id: 'diadesorte',
    slug: 'diadesorte',
    nome: 'Dia de Sorte',
    min: 7,
    max: 15,
    universoMin: 1,
    universoMax: 31,
    sorteia: 7,
    faixas: faixasPorAcerto(7, 4),
    detalhe: '7 a 15 dezenas · sorteia 7 (mês da sorte não é conferido)',
  },
}

export const LISTA_JOGOS: Jogo[] = Object.values(JOGOS)

export type Tema = {
  ink: string
  primary: string
  accent: string
  background: string
  secondary: string
  border: string
  card: string
  muted: string
  mutedForeground: string
}

export const TEMAS: Record<JogoId, Tema> = {
  megasena: {
    ink: 'oklch(0.24 0.035 160)',
    primary: 'oklch(0.56 0.13 160)',
    accent: 'oklch(0.84 0.15 88)',
    background: 'oklch(0.975 0.008 155)',
    secondary: 'oklch(0.93 0.025 155)',
    border: 'oklch(0.88 0.02 155)',
    card: 'oklch(0.995 0.003 155)',
    muted: 'oklch(0.94 0.012 155)',
    mutedForeground: 'oklch(0.47 0.03 160)',
  },
  quina: {
    ink: 'oklch(0.24 0.06 258)',
    primary: 'oklch(0.53 0.17 255)',
    accent: 'oklch(0.85 0.1 225)',
    background: 'oklch(0.972 0.012 255)',
    secondary: 'oklch(0.93 0.03 255)',
    border: 'oklch(0.88 0.025 255)',
    card: 'oklch(0.995 0.004 255)',
    muted: 'oklch(0.94 0.015 255)',
    mutedForeground: 'oklch(0.46 0.04 258)',
  },
  lotofacil: {
    ink: 'oklch(0.25 0.07 300)',
    primary: 'oklch(0.53 0.19 305)',
    accent: 'oklch(0.85 0.11 330)',
    background: 'oklch(0.972 0.012 305)',
    secondary: 'oklch(0.93 0.03 305)',
    border: 'oklch(0.88 0.025 305)',
    card: 'oklch(0.995 0.004 305)',
    muted: 'oklch(0.94 0.015 305)',
    mutedForeground: 'oklch(0.46 0.045 300)',
  },
  lotomania: {
    ink: 'oklch(0.25 0.045 45)',
    primary: 'oklch(0.55 0.16 45)',
    accent: 'oklch(0.85 0.13 75)',
    background: 'oklch(0.973 0.011 60)',
    secondary: 'oklch(0.93 0.028 55)',
    border: 'oklch(0.88 0.025 55)',
    card: 'oklch(0.995 0.003 60)',
    muted: 'oklch(0.94 0.013 55)',
    mutedForeground: 'oklch(0.46 0.035 45)',
  },
  timemania: {
    ink: 'oklch(0.24 0.04 205)',
    primary: 'oklch(0.55 0.11 200)',
    accent: 'oklch(0.86 0.1 190)',
    background: 'oklch(0.972 0.011 200)',
    secondary: 'oklch(0.93 0.026 200)',
    border: 'oklch(0.88 0.022 200)',
    card: 'oklch(0.995 0.004 200)',
    muted: 'oklch(0.94 0.012 200)',
    mutedForeground: 'oklch(0.46 0.03 205)',
  },
  duplasena: {
    ink: 'oklch(0.25 0.055 15)',
    primary: 'oklch(0.53 0.19 18)',
    accent: 'oklch(0.85 0.1 35)',
    background: 'oklch(0.972 0.011 20)',
    secondary: 'oklch(0.93 0.026 20)',
    border: 'oklch(0.88 0.024 20)',
    card: 'oklch(0.995 0.003 20)',
    muted: 'oklch(0.94 0.013 20)',
    mutedForeground: 'oklch(0.46 0.035 15)',
  },
  diadesorte: {
    ink: 'oklch(0.25 0.045 80)',
    primary: 'oklch(0.5 0.1 80)',
    accent: 'oklch(0.87 0.15 95)',
    background: 'oklch(0.973 0.011 85)',
    secondary: 'oklch(0.93 0.028 85)',
    border: 'oklch(0.88 0.025 85)',
    card: 'oklch(0.995 0.003 85)',
    muted: 'oklch(0.94 0.013 85)',
    mutedForeground: 'oklch(0.46 0.035 80)',
  },
}

export function variaveisTema(tema: Tema): Record<string, string> {
  return {
    '--ink': tema.ink,
    '--foreground': tema.ink,
    '--primary': tema.primary,
    '--ring': tema.primary,
    '--accent': tema.accent,
    '--background': tema.background,
    '--secondary': tema.secondary,
    '--secondary-foreground': tema.ink,
    '--border': tema.border,
    '--input': tema.border,
    '--card': tema.card,
    '--card-foreground': tema.ink,
    '--muted': tema.muted,
    '--muted-foreground': tema.mutedForeground,
  }
}

export function ehJogoId(valor: string): valor is JogoId {
  return valor in JOGOS
}

export type Aposta = {
  id: number
  nome: string
  numeros: number[]
}

export type Resultado = {
  concurso: number | null
  data: string | null
  dezenas: number[]
  fonte: 'oficial' | 'manual'
  especial: boolean
  ultimo: boolean
}

export type ApostaConferida = Aposta & {
  acertos: number[]
}

export type JogoLido = { nome: string; numeros: number[] }

export function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function parseNumeros(texto: string, jogo: Jogo): number[] {
  const encontrados = texto.match(/\d{1,2}/g) ?? []
  const validos = encontrados.map(Number).filter((n) => n >= jogo.universoMin && n <= jogo.universoMax)
  return Array.from(new Set(validos)).sort((a, b) => a - b)
}

export function validarNumeros(numeros: number[], jogo: Jogo): string | null {
  if (numeros.some((n) => n < jogo.universoMin || n > jogo.universoMax)) {
    return `As dezenas da ${jogo.nome} vão de ${pad(jogo.universoMin)} a ${pad(jogo.universoMax)}.`
  }
  if (numeros.length < jogo.min) {
    return `Uma aposta da ${jogo.nome} precisa de pelo menos ${jogo.min} dezenas (encontradas: ${numeros.length}).`
  }
  if (numeros.length > jogo.max) {
    return `Uma aposta da ${jogo.nome} pode ter no máximo ${jogo.max} dezenas.`
  }
  return null
}

export function conferir(apostas: Aposta[], resultado: Resultado | null): ApostaConferida[] {
  const sorteadas = new Set(resultado?.dezenas ?? [])
  return apostas
    .map((a) => ({ ...a, acertos: a.numeros.filter((n) => sorteadas.has(n)) }))
    .sort((a, b) => b.acertos.length - a.acertos.length || a.id - b.id)
}

export function faixaDe(acertos: number, jogo: Jogo): Faixa | undefined {
  return jogo.faixas.find((f) => f.acertos === acertos)
}

export function surpresinha(jogo: Jogo, quantidade = jogo.min): number[] {
  const universo = Array.from({ length: jogo.universoMax - jogo.universoMin + 1 }, (_, i) => jogo.universoMin + i)
  for (let i = universo.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[universo[i], universo[j]] = [universo[j], universo[i]]
  }
  return universo.slice(0, quantidade).sort((a, b) => a - b)
}
