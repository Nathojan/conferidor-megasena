'use client'

import { useMemo, useState } from 'react'
import { Dices, Eraser } from 'lucide-react'
import { pad, surpresinha, validarNumeros, type Jogo } from '@/lib/jogos'
import type { ResultadoAdicao } from '@/lib/local-store'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type Props = {
  jogo: Jogo
  onAdicionar: (apostas: { nome: string; numeros: number[] }[]) => ResultadoAdicao
}

export function VolanteEntry({ jogo, onAdicionar }: Props) {
  const [selecionados, setSelecionados] = useState<number[]>([])
  const [nome, setNome] = useState('')
  const [mensagem, setMensagem] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null)

  const dezenas = useMemo(
    () => Array.from({ length: jogo.universoMax - jogo.universoMin + 1 }, (_, i) => jogo.universoMin + i),
    [jogo],
  )

  const cheio = selecionados.length >= jogo.max
  const podeSalvar = !validarNumeros([...selecionados].sort((a, b) => a - b), jogo)

  function alternar(n: number) {
    setMensagem(null)
    setSelecionados((atual) => {
      if (atual.includes(n)) return atual.filter((x) => x !== n)
      if (atual.length >= jogo.max) return atual
      return [...atual, n].sort((a, b) => a - b)
    })
  }

  function sortear() {
    setMensagem(null)
    setSelecionados(surpresinha(jogo))
  }

  function salvar() {
    const numeros = [...selecionados].sort((a, b) => a - b)
    const erro = validarNumeros(numeros, jogo)
    if (erro) {
      setMensagem({ tipo: 'erro', texto: erro })
      return
    }
    const resultado = onAdicionar([{ nome, numeros }])
    if (resultado.duplicadas) {
      setMensagem({ tipo: 'erro', texto: 'Esta aposta já foi cadastrada; não foi salva novamente.' })
      return
    }
    setMensagem({ tipo: 'ok', texto: `Aposta salva neste navegador: ${numeros.map(pad).join(' ')}.` })
    setSelecionados([])
    setNome('')
  }

  const colunas = jogo.id === 'lotofacil' ? 'grid-cols-5' : 'grid-cols-5 sm:grid-cols-10'

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">
          {jogo.min === jogo.max
            ? `Marque exatamente ${jogo.min} dezenas (de ${pad(jogo.universoMin)} a ${pad(jogo.universoMax)}).`
            : `Marque de ${jogo.min} a ${jogo.max} dezenas (de ${pad(jogo.universoMin)} a ${pad(jogo.universoMax)}).`}
        </p>
        <p className="font-mono text-sm" role="status" aria-live="polite">
          <span className={cn('font-bold', podeSalvar ? 'text-primary' : 'text-foreground')}>{selecionados.length}</span>
          <span className="text-muted-foreground"> / {jogo.max} marcadas</span>
        </p>
      </div>

      <div
        className={cn('grid gap-1.5 rounded-xl border bg-card p-3', colunas, jogo.id === 'lotofacil' && 'mx-auto w-full max-w-xs')}
        role="group"
        aria-label={`Volante da ${jogo.nome}`}
      >
        {dezenas.map((n) => {
          const ativo = selecionados.includes(n)
          return (
            <button
              key={n}
              type="button"
              aria-pressed={ativo}
              disabled={!ativo && cheio}
              onClick={() => alternar(n)}
              className={cn(
                'flex aspect-square items-center justify-center rounded-full border font-mono text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                ativo
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-foreground hover:border-primary hover:bg-secondary',
                !ativo && cheio && 'cursor-not-allowed opacity-40',
              )}
            >
              {pad(n)}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm" onClick={sortear}>
          <Dices />
          Surpresinha
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setSelecionados([])
            setMensagem(null)
          }}
          disabled={!selecionados.length}
        >
          <Eraser />
          Limpar volante
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="nome-volante" className="sr-only">
          Nome da aposta (opcional)
        </label>
        <Input
          id="nome-volante"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Nome da aposta (opcional)"
          maxLength={80}
          className="sm:max-w-56"
        />
        <Button type="button" onClick={salvar} disabled={!podeSalvar}>
          Salvar aposta
        </Button>
      </div>

      {mensagem && (
        <p
          role={mensagem.tipo === 'erro' ? 'alert' : 'status'}
          className={mensagem.tipo === 'erro' ? 'text-sm text-destructive' : 'text-sm text-primary'}
        >
          {mensagem.texto}
        </p>
      )}
    </div>
  )
}
