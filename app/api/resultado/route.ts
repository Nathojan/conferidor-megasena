import { NextResponse } from 'next/server'
import { ehJogoId } from '@/lib/jogos'
import { consultarResultado } from '@/lib/resultado-oficial'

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
      },
      { status: 502 },
    )
  }
}
