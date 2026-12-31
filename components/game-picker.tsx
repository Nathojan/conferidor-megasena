import { LISTA_JOGOS, TEMAS, type JogoId } from '@/lib/jogos'
import { cn } from '@/lib/utils'

type Props = {
  ativo: JogoId
  contagem: Record<JogoId, number>
  onEscolher: (jogo: JogoId) => void
}

export function GamePicker({ ativo, contagem, onEscolher }: Props) {
  return (
    <nav aria-label="Escolher o jogo" className="mx-auto w-full max-w-6xl px-4 py-4 md:px-8">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Jogo</p>
        <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {LISTA_JOGOS.map((jogo) => {
            const selecionado = jogo.id === ativo
            const qtd = contagem[jogo.id] ?? 0
            return (
              <li key={jogo.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onEscolher(jogo.id)}
                  aria-current={selecionado ? 'true' : undefined}
                  className={cn(
                    'flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    selecionado
                      ? 'border-ink bg-ink text-ink-foreground'
                      : 'border-border bg-card text-foreground hover:border-primary hover:bg-secondary',
                  )}
                >
                  <span
                    aria-hidden
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: TEMAS[jogo.id].primary }}
                  />
                  {jogo.nome}
                  {qtd > 0 && (
                    <span
                      className={cn(
                        'rounded-full px-1.5 font-mono text-xs tabular-nums',
                        selecionado ? 'bg-ink-foreground/15 text-ink-foreground' : 'bg-muted text-muted-foreground',
                      )}
                      aria-label={`${qtd} aposta(s)`}
                    >
                      {qtd}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
