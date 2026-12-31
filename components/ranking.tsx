import { faixaDe, type ApostaConferida, type Jogo } from '@/lib/jogos'
import { cn } from '@/lib/utils'
import { NumberBall } from '@/components/number-ball'
import { BetActions, ClearAllButton } from '@/components/bet-actions'

type Props = {
  jogo: Jogo
  apostas: ApostaConferida[]
  temResultado: boolean
  onRemover: (id: number) => void
  onLimpar: () => void
}

export function Ranking({ jogo, apostas, temResultado, onRemover, onLimpar }: Props) {
  return (
    <section aria-labelledby="ranking-titulo" className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="ranking-titulo" className="text-2xl font-bold tracking-tight">
            Ranking de acertos
          </h2>
          <p className="text-sm text-muted-foreground">
            {apostas.length} aposta(s) da {jogo.nome} neste navegador
            {temResultado ? ', da que mais acertou para a que menos acertou.' : '.'}
          </p>
        </div>
        {apostas.length > 0 && <ClearAllButton onLimpar={onLimpar} />}
      </div>

      {apostas.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-card px-4 py-10 text-center text-sm text-muted-foreground">
          Nenhuma aposta da {jogo.nome} ainda. Monte pelo volante, envie uma foto ou digite as dezenas ao lado.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {apostas.map((a, posicao) => {
            const faixa = temResultado ? faixaDe(a.acertos.length, jogo) : undefined
            const acertos = new Set(a.acertos)
            return (
              <li
                key={a.id}
                className={cn(
                  'flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center',
                  faixa && 'border-primary ring-1 ring-primary',
                )}
              >
                <div className="flex items-center gap-3 sm:w-52 sm:shrink-0">
                  <span className="font-mono text-xs text-muted-foreground" aria-hidden>
                    {String(posicao + 1).padStart(2, '0')}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-semibold">{a.nome}</span>
                    <span className="font-mono text-xs text-muted-foreground">{a.numeros.length} dezenas</span>
                  </div>
                </div>

                <ul className="flex flex-1 flex-wrap gap-1.5" aria-label={`Dezenas de ${a.nome}`}>
                  {a.numeros.map((n) => (
                    <li key={n}>
                      <NumberBall numero={n} variante={acertos.has(n) ? 'acerto' : 'neutra'} />
                      {acertos.has(n) && <span className="sr-only"> (acertou)</span>}
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  {temResultado && (
                    <div className="flex flex-col items-start sm:items-end">
                      <span className="font-mono text-2xl font-bold tabular-nums leading-none">{a.acertos.length}</span>
                      <span className={cn('text-xs', faixa ? 'font-semibold text-primary' : 'text-muted-foreground')}>
                        {faixa ? faixa.nome : a.acertos.length === 1 ? 'acerto' : 'acertos'}
                      </span>
                    </div>
                  )}
                  <BetActions nome={a.nome} onRemover={() => onRemover(a.id)} />
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
