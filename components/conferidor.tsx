'use client'

import type { CSSProperties } from 'react'
import { JOGOS, TEMAS, conferir, variaveisTema, type JogoId } from '@/lib/jogos'
import { adicionarApostas, definirJogo, limparApostas, removerAposta, useEstado } from '@/lib/local-store'
import { GamePicker } from '@/components/game-picker'
import { ResultPanel } from '@/components/result-panel'
import { Verdict } from '@/components/verdict'
import { Ranking } from '@/components/ranking'
import { BetInput } from '@/components/bet-input'

export function Conferidor() {
  const estado = useEstado()

  if (!estado) {
    return (
      <main className="flex min-h-dvh flex-col">
        <header className="bg-ink text-ink-foreground">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-10 md:px-8 md:py-14">
            <h1 className="text-4xl font-black tracking-tight text-balance md:text-6xl">Conferidor de Loterias</h1>
            <p className="max-w-xl leading-relaxed text-ink-foreground/70 text-pretty">
              Mega-Sena, Quina, Lotofácil e mais: marque o volante, envie fotos ou digite as dezenas. Tudo fica salvo só
              no seu navegador.
            </p>
          </div>
        </header>
        <p className="mx-auto w-full max-w-6xl px-4 py-10 text-sm text-muted-foreground md:px-8" role="status">
          Carregando suas apostas…
        </p>
      </main>
    )
  }

  const jogo = JOGOS[estado.jogo]
  const { apostas, resultado } = estado.porJogo[estado.jogo]
  const conferidas = conferir(apostas, resultado)
  const contagem = Object.fromEntries(
    (Object.keys(JOGOS) as JogoId[]).map((id) => [id, estado.porJogo[id].apostas.length]),
  ) as Record<JogoId, number>
  const estilo = variaveisTema(TEMAS[estado.jogo]) as CSSProperties

  return (
    <main className="flex min-h-dvh flex-col bg-background" style={estilo} data-jogo={estado.jogo}>
      <header className="bg-ink text-ink-foreground">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 md:px-8 md:py-14">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-black tracking-tight text-balance md:text-6xl">Conferidor de Loterias</h1>
            <p className="max-w-xl leading-relaxed text-ink-foreground/70 text-pretty">
              Mega-Sena, Quina, Lotofácil e mais: marque o volante, envie fotos ou digite as dezenas. Tudo fica salvo só
              no seu navegador.
            </p>
          </div>
          <ResultPanel key={jogo.id} jogo={jogo} resultado={resultado} />
        </div>
      </header>

      <div className="border-b bg-card">
        <GamePicker ativo={estado.jogo} contagem={contagem} onEscolher={definirJogo} />
      </div>

      <div className="border-b bg-secondary">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">
          <Verdict key={jogo.id} apostas={conferidas} temResultado={Boolean(resultado)} jogo={jogo} />
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-4 py-10 md:px-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <BetInput key={jogo.id} jogo={jogo} onAdicionar={(novas) => adicionarApostas(jogo.id, novas)} />
        <Ranking
          jogo={jogo}
          apostas={conferidas}
          temResultado={Boolean(resultado)}
          onRemover={(id) => removerAposta(jogo.id, id)}
          onLimpar={() => limparApostas(jogo.id)}
        />
      </div>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-6 text-xs leading-relaxed text-muted-foreground md:px-8">
          <p>
            Este é um projeto independente, sem afiliação ou endosso da Caixa Econômica Federal. Os resultados são
            consultados diretamente no{' '}
            <a
              href="https://loterias.caixa.gov.br/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              portal oficial das Loterias CAIXA
            </a>
            . Confirme sempre o resultado e as regras no portal oficial. Prêmios extras como time do coração
            (Timemania), mês da sorte (Dia de Sorte) e o 2º sorteio (Dupla Sena) não são conferidos aqui.
          </p>
          <p>
            Suas apostas e resultados ficam guardados apenas neste navegador (armazenamento local) e não são enviados
            para um servidor. Fotos são processadas no navegador. Ao consultar um resultado, a modalidade e o número do
            concurso são enviados ao servidor da aplicação para buscar os dados na CAIXA. Em produção, usamos Vercel
            Analytics para métricas de navegação. Limpar os dados do navegador apaga suas listas.
          </p>
          <p>
            Desenvolvido por{' '}
            <a href="https://github.com/Nathojan" className="underline underline-offset-2">
              Nathojan
            </a>
            .
          </p>
        </div>
      </footer>
    </main>
  )
}
