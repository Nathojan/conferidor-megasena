import { cn } from '@/lib/utils'
import { pad } from '@/lib/jogos'

type Props = {
  numero: number
  variante?: 'sorteada' | 'acerto' | 'neutra'
  tamanho?: 'sm' | 'lg'
}

export function NumberBall({ numero, variante = 'neutra', tamanho = 'sm' }: Props) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-mono font-semibold tabular-nums',
        tamanho === 'lg' ? 'size-12 text-lg md:size-16 md:text-2xl' : 'size-8 text-sm',
        variante === 'sorteada' && 'bg-accent text-accent-foreground shadow-[inset_0_-3px_0_oklch(0_0_0/0.15)]',
        variante === 'acerto' && 'bg-primary text-primary-foreground',
        variante === 'neutra' && 'border border-border bg-card text-muted-foreground',
      )}
    >
      {pad(numero)}
    </span>
  )
}
