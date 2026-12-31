'use client'

import { useSyncExternalStore } from 'react'
import {
  JOGOS,
  LISTA_JOGOS,
  ehJogoId,
  validarNumeros,
  type Aposta,
  type JogoId,
  type Resultado,
} from './jogos'

const CHAVE = 'conferidor-loterias:v1'
const CHAVE_ANTIGA = 'conferidor-mega:v1'

export type EstadoJogo = { apostas: Aposta[]; resultado: Resultado | null }
export type Estado = { jogo: JogoId; porJogo: Record<JogoId, EstadoJogo> }
export type ResultadoAdicao = { adicionadas: number; duplicadas: number }

let estado: Estado | null = null
const ouvintes = new Set<() => void>()

function estadoVazio(): Estado {
  const porJogo = {} as Record<JogoId, EstadoJogo>
  for (const jogo of LISTA_JOGOS) porJogo[jogo.id] = { apostas: [], resultado: null }
  return { jogo: 'megasena', porJogo }
}

function normalizarApostas(bruto: unknown, jogoId: JogoId): Aposta[] {
  if (!Array.isArray(bruto)) return []
  const jogo = JOGOS[jogoId]
  return bruto
    .filter((a): a is { nome?: unknown; numeros?: unknown } => Boolean(a) && typeof a === 'object')
    .map((a) => ({
      nome: typeof a.nome === 'string' ? a.nome.slice(0, 80) : 'Aposta',
      numeros: Array.isArray(a.numeros)
        ? Array.from(
            new Set(
              a.numeros.filter(
                (n): n is number => Number.isInteger(n) && n >= jogo.universoMin && n <= jogo.universoMax,
              ),
            ),
          ).sort((x, y) => x - y)
        : [],
    }))
    .filter((a) => !validarNumeros(a.numeros, jogo))
    .map((a, i) => ({ id: i, ...a }))
}

function normalizarResultado(bruto: unknown, jogoId: JogoId): Resultado | null {
  if (!bruto || typeof bruto !== 'object') return null
  const jogo = JOGOS[jogoId]
  const r = bruto as Partial<Resultado>
  if (!Array.isArray(r.dezenas)) return null
  const dezenas = Array.from(
    new Set(r.dezenas.filter((n): n is number => Number.isInteger(n) && n >= jogo.universoMin && n <= jogo.universoMax)),
  ).sort((x, y) => x - y)
  if (dezenas.length !== jogo.sorteia) return null
  return {
    concurso: typeof r.concurso === 'number' ? r.concurso : null,
    data: typeof r.data === 'string' ? r.data : null,
    dezenas,
    fonte: r.fonte === 'oficial' ? 'oficial' : 'manual',
    especial: Boolean(r.especial),
    ultimo: Boolean(r.ultimo),
  }
}

function normalizar(bruto: unknown): Estado | null {
  if (!bruto || typeof bruto !== 'object') return null
  const { jogo, porJogo } = bruto as { jogo?: unknown; porJogo?: unknown }
  if (!porJogo || typeof porJogo !== 'object') return null
  const origem = porJogo as Record<string, unknown>
  const base = estadoVazio()
  for (const regras of LISTA_JOGOS) {
    const entrada = origem[regras.id] as { apostas?: unknown; resultado?: unknown } | undefined
    if (!entrada) continue
    base.porJogo[regras.id] = {
      apostas: normalizarApostas(entrada.apostas, regras.id),
      resultado: normalizarResultado(entrada.resultado, regras.id),
    }
  }
  base.jogo = typeof jogo === 'string' && ehJogoId(jogo) ? jogo : 'megasena'
  return base
}

function migrarDaVersaoAntiga(): Estado | null {
  try {
    const bruto = localStorage.getItem(CHAVE_ANTIGA)
    if (!bruto) return null
    const antigo = JSON.parse(bruto) as { apostas?: unknown; resultado?: unknown }
    const base = estadoVazio()
    base.porJogo.megasena = {
      apostas: normalizarApostas(antigo.apostas, 'megasena'),
      resultado: normalizarResultado(antigo.resultado, 'megasena'),
    }
    return base
  } catch {
    return null
  }
}

function registrar() {
  if (!estado) return
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado))
  } catch {
    // armazenamento cheio ou bloqueado: mantém apenas em memória
  }
}

function carregar(): Estado {
  if (estado) return estado
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (bruto) {
      const normalizado = normalizar(JSON.parse(bruto))
      if (normalizado) estado = normalizado
    }
    if (!estado) {
      const migrado = migrarDaVersaoAntiga()
      if (migrado) {
        estado = migrado
        localStorage.removeItem(CHAVE_ANTIGA)
        registrar()
      }
    }
  } catch {
    // dados corrompidos ou localStorage bloqueado
  }
  estado ??= estadoVazio()
  return estado
}

function definir(proximo: Estado) {
  estado = proximo
  registrar()
  ouvintes.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  ouvintes.add(fn)
  const aoMudarOutraAba = (e: StorageEvent) => {
    if (e.key !== CHAVE) return
    estado = null
    carregar()
    fn()
  }
  window.addEventListener('storage', aoMudarOutraAba)
  return () => {
    ouvintes.delete(fn)
    window.removeEventListener('storage', aoMudarOutraAba)
  }
}

export function useEstado(): Estado | null {
  return useSyncExternalStore(subscribe, carregar, () => null)
}

export function definirJogo(jogo: JogoId) {
  const atual = carregar()
  if (atual.jogo === jogo) return
  definir({ ...atual, jogo })
}

export function adicionarApostas(jogoId: JogoId, novas: { nome: string; numeros: number[] }[]): ResultadoAdicao {
  const atual = carregar()
  const doJogo = atual.porJogo[jogoId]
  const chavesExistentes = new Set(doJogo.apostas.map((a) => [...a.numeros].sort((x, y) => x - y).join(',')))
  const unicas = novas.filter((aposta) => {
    const chave = [...aposta.numeros].sort((x, y) => x - y).join(',')
    if (chavesExistentes.has(chave)) return false
    chavesExistentes.add(chave)
    return true
  })
  const inicio = doJogo.apostas.reduce((max, a) => Math.max(max, a.id), -1) + 1
  if (!unicas.length) return { adicionadas: 0, duplicadas: novas.length }
  definir({
    ...atual,
    porJogo: {
      ...atual.porJogo,
      [jogoId]: {
        ...doJogo,
        apostas: [
          ...doJogo.apostas,
          ...unicas.map((a, i) => ({
            id: inicio + i,
            nome: a.nome.trim().slice(0, 80) || `Aposta ${inicio + i + 1}`,
            numeros: [...a.numeros].sort((x, y) => x - y),
          })),
        ],
      },
    },
  })
  return { adicionadas: unicas.length, duplicadas: novas.length - unicas.length }
}

export function removerAposta(jogoId: JogoId, id: number) {
  const atual = carregar()
  const doJogo = atual.porJogo[jogoId]
  definir({
    ...atual,
    porJogo: {
      ...atual.porJogo,
      [jogoId]: { ...doJogo, apostas: doJogo.apostas.filter((a) => a.id !== id) },
    },
  })
}

export function limparApostas(jogoId: JogoId) {
  const atual = carregar()
  definir({
    ...atual,
    porJogo: { ...atual.porJogo, [jogoId]: { ...atual.porJogo[jogoId], apostas: [] } },
  })
}

export function definirResultado(jogoId: JogoId, resultado: Resultado) {
  const atual = carregar()
  definir({
    ...atual,
    porJogo: { ...atual.porJogo, [jogoId]: { ...atual.porJogo[jogoId], resultado } },
  })
}
