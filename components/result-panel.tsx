'use client'

import { useState } from 'react'
import { Loader2, PencilLine, RefreshCw } from 'lucide-react'
import { parseNumeros, pad, type Jogo, type Resultado } from '@/lib/jogos'
import { definirResultado } from '@/lib/local-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NumberBall } from '@/components/number-ball'

type Props = { jogo: Jogo; resultado: Resultado | null }

function mascararDezenas(valor: string, quantidade: number): string {
  const digitos = valor.replace(/\D/g, '').slice(0, quantidade * 2)
  return digitos.replace(/(\d{2})(?=\d)/g, '$1 ')
}

function completarDezenas(valor: string): string {
  return (valor.match(/\d{1,2}/g) ?? []).map((grupo) => grupo.padStart(2, '0')).join(' ')
}

export function ResultPanel({ jogo, resultado }: Props) {
  const [modoManual, setModoManual] = useState(false)
  const [concurso, setConcurso] = useState(resultado?.concurso ? String(resultado.concurso) : '')
  const [dezenasTexto, setDezenasTexto] = useState('')
  const [mensagem, setMensagem] = useState<string | null>(null)
  const [pendente, setPendente] = useState<'oficial' | 'manual' | null>(null)

  const concursoNumero = concurso.trim() ? Number(concurso) : null

  async function buscar() {
    setMensagem(null)
    setPendente('oficial')
    try {
      const params = new URLSearchParams({ jogo: jogo.id })
      if (concursoNumero) params.set('concurso', String(concursoNumero))
      const res = await fetch(`/api/resultado?${params}`)
      const json = await res.json()
      if (!res.ok) {
        const erro = json.erro ?? 'Não foi possível buscar o resultado oficial.'
        setMensagem(json.diagnostico ? `${erro} (diagnóstico: ${json.diagnostico})` : erro)
        return
      }
      const oficial = json as Resultado
      definirResultado(jogo.id, oficial)
      setConcurso(oficial.concurso ? String(oficial.concurso) : '')
    } catch {
      setMensagem('Não consegui buscar o resultado oficial agora. Tente novamente ou insira manualmente.')
    } finally {
      setPendente(null)
    }
  }

  function salvarManual(e: React.FormEvent) {
    e.preventDefault()
    setMensagem(null)
    const dezenas = parseNumeros(dezenasTexto, jogo)
    if (dezenas.length !== jogo.sorteia) {
      setMensagem(`A ${jogo.nome} sorteia ${jogo.sorteia} dezenas — informe exatamente ${jogo.sorteia} (encontradas: ${dezenas.length}).`)
      return
    }
    definirResultado(jogo.id, {
      concurso: null,
      data: null,
      dezenas,
      fonte: 'manual',
      especial: false,
      ultimo: false,
    })
    setModoManual(false)
    setConcurso('')
    setDezenasTexto('')
  }

  const tamanhoPlaceholder = jogo.sorteia > 10 ? 'size-10 text-sm md:size-12 md:text-base' : 'size-12 md:size-16'

  return (
    <section aria-labelledby="resultado-titulo" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          {jogo.nome}
          {resultado?.especial ? ' · edição especial' : ''}
        </p>

        {resultado ? (
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 id="resultado-titulo" className="text-2xl font-bold tracking-tight text-ink-foreground md:text-3xl">
              {resultado.fonte === 'manual' ? (
                'Inserção manual'
              ) : (
                <>
                  {resultado.ultimo ? 'Último concurso' : 'Concurso'}{' '}
                  <span className="font-mono tabular-nums text-accent">{resultado.concurso ?? '—'}</span>
                </>
              )}
            </h2>
            {resultado.data && <span className="font-mono text-sm text-ink-foreground/70">{resultado.data}</span>}
            {resultado.ultimo && resultado.fonte === 'oficial' && (
              <span className="rounded-full bg-ink-foreground/10 px-2 py-0.5 text-xs text-ink-foreground/70">
                resultado mais recente divulgado
              </span>
            )}
          </div>
        ) : (
          <h2 id="resultado-titulo" className="text-2xl font-bold tracking-tight text-ink-foreground md:text-3xl">
            Aguardando resultado
          </h2>
        )}

        {resultado ? (
          <ul className="flex flex-wrap gap-2 md:gap-3" aria-label="Dezenas sorteadas">
            {resultado.dezenas.map((n) => (
              <li key={n}>
                <NumberBall numero={n} variante="sorteada" tamanho={jogo.sorteia > 10 ? 'sm' : 'lg'} />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="flex flex-wrap gap-2 md:gap-3" aria-label="Dezenas ainda não definidas">
            {Array.from({ length: jogo.sorteia }, (_, i) => (
              <li
                key={i}
                className={`flex items-center justify-center rounded-full border-2 border-dashed border-ink-foreground/30 font-mono text-ink-foreground/40 ${tamanhoPlaceholder}`}
              >
                ??
              </li>
            ))}
          </ul>
        )}

        {resultado && (
          <p className="text-sm text-ink-foreground/70">
            Fonte: {resultado.fonte === 'oficial' ? 'resultado oficial da Caixa' : 'dezenas digitadas por você'}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="concurso" className="text-xs font-medium text-ink-foreground/70">
              Concurso (vazio = último divulgado)
            </label>
            <Input
              id="concurso"
              inputMode="numeric"
              value={concurso}
              onChange={(e) => setConcurso(e.target.value.replace(/\D/g, ''))}
              placeholder="ex: 3099"
              className="h-10 w-36 border-ink-foreground/25 bg-ink-foreground/5 font-mono text-ink-foreground placeholder:text-ink-foreground/40"
            />
          </div>
          <Button
            onClick={buscar}
            disabled={pendente !== null}
            className="h-10 bg-accent text-accent-foreground hover:bg-accent/90"
          >
            {pendente === 'oficial' ? <Loader2 className="animate-spin" /> : <RefreshCw />}
            Buscar resultado oficial
          </Button>
          <Button
            variant="ghost"
            onClick={() => setModoManual((v) => !v)}
            className="h-10 text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
            aria-expanded={modoManual}
          >
            <PencilLine />
            Inserir manualmente
          </Button>
        </div>

        {modoManual && (
          <form onSubmit={salvarManual} className="flex flex-wrap items-end gap-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="dezenas-manuais" className="text-xs font-medium text-ink-foreground/70">
                {jogo.sorteia} dezenas sorteadas
              </label>
              <Input
                id="dezenas-manuais"
                inputMode="numeric"
                autoComplete="off"
                value={dezenasTexto}
                onChange={(e) => setDezenasTexto(mascararDezenas(e.target.value, jogo.sorteia))}
                onBlur={() => setDezenasTexto((atual) => completarDezenas(atual))}
                placeholder={`ex: ${Array.from({ length: Math.min(jogo.sorteia, 6) }, (_, i) => pad(jogo.universoMin + i * 2 + 1)).join(' ')}${jogo.sorteia > 6 ? ' …' : ''}`}
                className="h-10 w-72 border-ink-foreground/25 bg-ink-foreground/5 font-mono text-ink-foreground placeholder:text-ink-foreground/40"
              />
            </div>
            <Button type="submit" disabled={pendente !== null} className="h-10 bg-primary text-primary-foreground">
              Salvar resultado
            </Button>
          </form>
        )}

        {mensagem && (
          <p role="alert" className="text-sm text-accent">
            {mensagem}
          </p>
        )}
      </div>
    </section>
  )
}
