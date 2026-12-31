import { JOGOS, pad, type JogoId, type Resultado } from './jogos'

type ApiCaixa = {
  numero: number
  dataApuracao: string
  listaDezenas: string[]
  indicadorConcursoEspecial?: number
}

type ApiComunidade = {
  concurso: number
  data: string
  dezenas: string[]
  concursoEspecial?: boolean
}

function paraDezenas(lista: string[] | undefined, jogoId: JogoId): number[] | null {
  const jogo = JOGOS[jogoId]
  const todos = (lista ?? []).flatMap((v) => v.match(/\d+/g) ?? []).map(Number)
  // A Dupla Sena divulga os dois sorteios juntos: as primeiras dezenas são do 1º sorteio.
  const numeros = (todos.length === jogo.sorteia * 2 ? todos.slice(0, jogo.sorteia) : todos).filter(
    (n) => n >= jogo.universoMin && n <= jogo.universoMax,
  )
  const unicos = Array.from(new Set(numeros)).sort((a, b) => a - b)
  return unicos.length === jogo.sorteia ? unicos : null
}

function formatarData(valor: string | null | undefined): string | null {
  if (!valor) return null
  const iso = valor.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (iso) return `${pad(Number(iso[3]))}/${pad(Number(iso[2]))}/${iso[1]}`
  const br = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})/)
  return br ? valor : null
}

async function buscarApiComunidade(jogoId: JogoId, concurso: number | null): Promise<Resultado> {
  const jogo = JOGOS[jogoId]
  const res = await fetch(
    `https://loteriascaixa-api.herokuapp.com/api/${jogo.slug}/${concurso ?? 'latest'}`,
    {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    },
  )
  if (!res.ok) throw new Error(`COMUNIDADE_HTTP_${res.status}`)

  const json = (await res.json()) as ApiComunidade
  const dezenas = paraDezenas(json.dezenas, jogoId)
  if (!dezenas || !Number.isInteger(json.concurso)) {
    throw new Error('Resultado inválido na API comunitária')
  }

  return {
    concurso: json.concurso,
    data: formatarData(json.data),
    dezenas,
    fonte: 'oficial',
    especial: Boolean(json.concursoEspecial),
    ultimo: concurso === null,
  }
}

async function buscarApiCaixa(jogoId: JogoId, concurso: number | null): Promise<Resultado> {
  const jogo = JOGOS[jogoId]
  const res = await fetch(`https://servicebus2.caixa.gov.br/portaldeloterias/api/${jogo.slug}/${concurso ?? ''}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
    headers: {
      Accept: 'application/json',
      Origin: 'https://loterias.caixa.gov.br',
      Referer: 'https://loterias.caixa.gov.br/',
      'User-Agent': 'Mozilla/5.0',
    },
  })
  if (!res.ok) throw new Error(`CAIXA_HTTP_${res.status}`)
  const json = (await res.json()) as ApiCaixa
  const dezenas = paraDezenas(json.listaDezenas, jogoId)
  if (!dezenas) throw new Error('Resultado ainda não divulgado')
  return {
    concurso: json.numero,
    data: formatarData(json.dataApuracao),
    dezenas,
    fonte: 'oficial',
    especial: json.indicadorConcursoEspecial === 2,
    ultimo: concurso === null,
  }
}

export async function consultarResultado(jogoId: JogoId, concurso: number | null): Promise<Resultado> {
  try {
    return await buscarApiComunidade(jogoId, concurso)
  } catch (erroComunidade) {
    console.warn('API comunitária de resultados indisponível; tentando a API da Caixa:', erroComunidade)
    try {
      return await buscarApiCaixa(jogoId, concurso)
    } catch (erroCaixa) {
      throw new AggregateError(
        [erroComunidade, erroCaixa],
        'Todas as fontes de resultados estão indisponíveis',
      )
    }
  }
}
