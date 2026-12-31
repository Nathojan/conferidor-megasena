import type { ApostaConferida, Jogo } from '@/lib/jogos'

type Props = { apostas: ApostaConferida[]; temResultado: boolean; jogo: Jogo }

export function Verdict({ apostas, temResultado, jogo }: Props) {
  if (!temResultado) {
    return (
      <p className="text-lg leading-relaxed text-pretty">
        Busque o resultado oficial ou insira as dezenas sorteadas para conferir suas apostas da {jogo.nome}.
      </p>
    )
  }
  if (!apostas.length) {
    return <p className="text-lg leading-relaxed">Adicione suas apostas da {jogo.nome} para conferir.</p>
  }

  const contagem = jogo.faixas.map((f) => ({
    n: f.acertos,
    faixa: f.nome,
    qtd: apostas.filter((a) => a.acertos.length === f.acertos).length,
  }))
  const premiadas = contagem.reduce((s, c) => s + c.qtd, 0)
  const melhor = apostas[0]?.acertos.length ?? 0

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <p className="text-2xl font-bold tracking-tight text-balance md:text-3xl" role="status">
        {premiadas > 0
          ? `${premiadas} aposta${premiadas > 1 ? 's' : ''} premiada${premiadas > 1 ? 's' : ''} na ${jogo.nome}!`
          : `Nenhuma aposta premiada. Melhor resultado: ${melhor} acerto${melhor === 1 ? '' : 's'}.`}
      </p>
      <dl className="flex flex-wrap gap-2">
        {contagem.map((c) => (
          <div
            key={c.n}
            className={`flex min-w-20 flex-col items-center rounded-lg border px-3 py-2 ${c.qtd ? 'border-primary bg-primary text-primary-foreground' : 'bg-card'}`}
          >
            <dt className="text-xs font-medium whitespace-nowrap">{c.faixa}</dt>
            <dd className="font-mono text-xl font-bold tabular-nums">{c.qtd}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
