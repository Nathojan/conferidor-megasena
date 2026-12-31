import { NextResponse } from 'next/server'
import { ehJogoId } from '@/lib/jogos'
import { consultarResultado } from '@/lib/resultado-oficial'

function diagnosticoDaFalha(error: unknown): string {
  if (!(error instanceof Error)) return 'FALHA_DESCONHECIDA'
  if (error instanceof AggregateError) return 'TODAS_AS_APIS_FALHARAM'

  const statusCaixa = error.message.match(/^CAIXA_HTTP_(\d{3})$/)?.[1]
  if (statusCaixa) return `CAIXA_HTTP_${statusCaixa}`
  if (error.name === 'TimeoutError' || error.name === 'AbortError') return 'TIMEOUT'
  if (error.name === 'SyntaxError') return 'RESPOSTA_INVALIDA'
  if (error.name === 'TypeError') return 'FALHA_DE_REDE'
  return 'FALHA_DESCONHECIDA'
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const jogoParam = params.get('jogo') ?? 'megasena'
  if (!ehJogoId(jogoParam)) {
    return NextResponse.json({ erro: 'Jogo desconhecido.' }, { status: 400 })
  }

  const concursoParam = params.get('concurso')
  let concurso: number | null = null
  if (concursoParam) {
    if (!/^\d{1,6}$/.test(concursoParam)) {
      return NextResponse.json({ erro: 'Número de concurso inválido.' }, { status: 400 })
    }
    concurso = Number(concursoParam)
  }

  try {
    const resultado = await consultarResultado(jogoParam, concurso)
    return NextResponse.json(resultado)
  } catch (error) {
    console.error('Falha ao consultar o resultado oficial da Caixa:', error)
    return NextResponse.json(
      {
        erro: 'Não consegui buscar o resultado oficial agora (talvez ainda não tenha sido divulgado). Tente novamente ou insira as dezenas manualmente.',
        diagnostico: diagnosticoDaFalha(error),
      },
      { status: 502 },
    )
  }
}
