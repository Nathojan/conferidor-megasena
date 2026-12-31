'use client'

import { useState } from 'react'
import { FileUp } from 'lucide-react'
import { parseNumeros, validarNumeros, type Jogo } from '@/lib/jogos'
import type { ResultadoAdicao } from '@/lib/local-store'
import { converterArquivoParaLinhas } from '@/lib/arquivo-apostas'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

type Props = {
  jogo: Jogo
  onAdicionar: (apostas: { nome: string; numeros: number[] }[]) => ResultadoAdicao
}

function interpretar(texto: string, jogo: Jogo) {
  const apostas: { nome: string; numeros: number[] }[] = []
  const erros: string[] = []
  texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .forEach((linha, i) => {
      const [nums, ...nome] = linha.split('#')
      const numeros = parseNumeros(nums, jogo)
      const erro = validarNumeros(numeros, jogo)
      if (erro) erros.push(`Linha ${i + 1}: ${erro}`)
      else apostas.push({ nome: nome.join('#').trim(), numeros })
    })
  return { apostas, erros }
}

export function ManualEntry({ jogo, onAdicionar }: Props) {
  const [texto, setTexto] = useState('')
  const [mensagem, setMensagem] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null)

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    const { apostas, erros } = interpretar(texto, jogo)
    if (erros.length) {
      setMensagem({ tipo: 'erro', texto: erros.join(' ') })
      return
    }
    if (!apostas.length) {
      setMensagem({ tipo: 'erro', texto: 'Digite pelo menos uma aposta.' })
      return
    }
    const resultado = onAdicionar(apostas)
    setTexto('')
    setMensagem({
      tipo: 'ok',
      texto: resultado.duplicadas
        ? resultado.adicionadas
          ? `${resultado.adicionadas} aposta(s) salva(s); ${resultado.duplicadas} duplicada(s) ignorada(s).`
          : `Nenhuma aposta nova foi salva; ${resultado.duplicadas} duplicada(s) ignorada(s).`
        : `${resultado.adicionadas} aposta(s) salva(s) neste navegador.`,
    })
  }

  async function carregarArquivos(arquivos: FileList | null) {
    if (!arquivos?.length) return
    const linhas: string[] = []
    let ignoradas = 0
    let invalidos = 0
    for (const arquivo of Array.from(arquivos)) {
      if (!/\.(txt|csv|tsv)$/i.test(arquivo.name)) {
        invalidos++
        continue
      }
      try {
        const resultado = converterArquivoParaLinhas(await arquivo.text())
        linhas.push(...resultado.linhas)
        ignoradas += resultado.ignoradas
      } catch {
        invalidos++
      }
    }
    if (linhas.length) setTexto((atual) => [atual.trim(), ...linhas].filter(Boolean).join('\n'))
    const avisos = [
      ignoradas > 0 && `${ignoradas} linha(s) sem dezenas ignorada(s)`,
      invalidos > 0 && `${invalidos} arquivo(s) não são .txt ou .csv`,
    ].filter(Boolean)

    if (!linhas.length) {
      setMensagem({
        tipo: 'erro',
        texto: `Não encontrei dezenas nos arquivos. Use linhas como "05,12,23,34,45,56,Bolão" ou "05 12 23 34 45 56 # Bolão".${avisos.length ? ` (${avisos.join('; ')})` : ''}`,
      })
      return
    }
    setMensagem({
      tipo: 'ok',
      texto: `${linhas.length} linha(s) carregada(s) do arquivo — revise e clique em Salvar apostas.${avisos.length ? ` (${avisos.join('; ')})` : ''}`,
    })
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-3">
      <label htmlFor="apostas-texto" className="text-sm leading-relaxed text-muted-foreground">
        Uma aposta por linha — {jogo.detalhe}. Separe as dezenas com espaço, vírgula ou traço; para dar um nome, use{' '}
        <code className="rounded bg-muted px-1 font-mono text-foreground">#</code> no fim. Também dá para carregar um
        arquivo <span className="font-medium text-foreground">.txt</span> ou{' '}
        <span className="font-medium text-foreground">.csv</span> abaixo.
      </label>
      <Textarea
        id="apostas-texto"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        rows={6}
        placeholder={'05 12 23 34 45 56 # Bolão do trabalho\n01-07-19-28-33-60'}
        className="font-mono"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Salvar apostas</Button>
        <label
          htmlFor="arquivo-apostas"
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border bg-background px-4 text-sm font-medium shadow-xs transition-colors hover:bg-secondary has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
        >
          <FileUp className="size-4" aria-hidden />
          Carregar .txt ou .csv
          <input
            id="arquivo-apostas"
            type="file"
            accept=".txt,.csv,text/plain,text/csv"
            multiple
            className="sr-only"
            onChange={(e) => {
              carregarArquivos(e.target.files)
              e.target.value = ''
            }}
          />
        </label>
        {mensagem && (
          <p
            role={mensagem.tipo === 'erro' ? 'alert' : 'status'}
            className={mensagem.tipo === 'erro' ? 'text-sm text-destructive' : 'text-sm text-primary'}
          >
            {mensagem.texto}
          </p>
        )}
      </div>
    </form>
  )
}
