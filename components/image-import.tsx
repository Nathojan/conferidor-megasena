'use client'

import { useState } from 'react'
import { ImageUp, Loader2, X } from 'lucide-react'
import { pad, parseNumeros, validarNumeros, type Jogo } from '@/lib/jogos'
import type { ResultadoAdicao } from '@/lib/local-store'
import { lerComTesseract } from '@/lib/ocr-local'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type Rascunho = { chave: string; nome: string; numerosTexto: string }
type Props = {
  jogo: Jogo
  onAdicionar: (apostas: { nome: string; numeros: number[] }[]) => ResultadoAdicao
}

export function ImageImport({ jogo, onAdicionar }: Props) {
  const [rascunhos, setRascunhos] = useState<Rascunho[]>([])
  const [progresso, setProgresso] = useState<string | null>(null)
  const [erros, setErros] = useState<string[]>([])
  const [sucesso, setSucesso] = useState<string | null>(null)

  async function processar(arquivos: FileList | null) {
    if (!arquivos?.length) return
    setErros([])
    setSucesso(null)
    const lista = Array.from(arquivos)
    for (const [i, arquivo] of lista.entries()) {
      setProgresso(`Lendo imagem ${i + 1} de ${lista.length}…`)
      try {
        const jogos = await lerComTesseract(arquivo, jogo)
        if (!jogos.length) {
          setErros((e) => [
            ...e,
            `${arquivo.name}: não encontrei apostas válidas da ${jogo.nome}. Confira se o jogo selecionado é esse mesmo, tente um print mais nítido ou use o volante.`,
          ])
          continue
        }
        setRascunhos((atual) => [
          ...atual,
          ...jogos.map((j, k) => ({
            chave: `${Date.now()}-${i}-${k}`,
            nome: `${arquivo.name.replace(/\.[^.]+$/, '')} · ${j.nome}`,
            numerosTexto: j.numeros.map(pad).join(' '),
          })),
        ])
      } catch {
        setErros((e) => [...e, `${arquivo.name}: não foi possível processar a imagem.`])
      }
    }
    setProgresso(null)
  }

  function atualizar(chave: string, campo: 'nome' | 'numerosTexto', valor: string) {
    setRascunhos((atual) => atual.map((r) => (r.chave === chave ? { ...r, [campo]: valor } : r)))
  }

  function salvar() {
    const apostas = rascunhos.map((r) => ({
      nome: r.nome.trim().slice(0, 80),
      numeros: parseNumeros(r.numerosTexto, jogo),
    }))
    const invalida = apostas.findIndex((a) => validarNumeros(a.numeros, jogo))
    if (invalida >= 0) {
      setErros([`Jogo ${invalida + 1}: ${validarNumeros(apostas[invalida].numeros, jogo)}`])
      return
    }
    const resultado = onAdicionar(apostas)
    setRascunhos([])
    setErros([])
    setSucesso(
      resultado.duplicadas
        ? resultado.adicionadas
          ? `${resultado.adicionadas} aposta(s) salva(s); ${resultado.duplicadas} duplicada(s) ignorada(s).`
          : `Nenhuma aposta nova foi salva; ${resultado.duplicadas} duplicada(s) ignorada(s).`
        : `${resultado.adicionadas} aposta(s) salva(s) neste navegador.`,
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <label
        htmlFor="imagens-apostas"
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input bg-muted/50 px-4 py-8 text-center transition-colors hover:border-primary hover:bg-secondary has-focus-visible:border-primary"
      >
        {progresso ? <Loader2 className="size-6 animate-spin text-primary" aria-hidden /> : <ImageUp className="size-6 text-primary" aria-hidden />}
        <span className="font-medium">{progresso ?? 'Enviar fotos dos comprovantes'}</span>
        <span className="text-sm text-muted-foreground">
          Pode selecionar várias de uma vez. A leitura procura apostas com{' '}
          {jogo.min === jogo.max ? `exatamente ${jogo.min}` : `de ${jogo.min} a ${jogo.max}`} dezenas da {jogo.nome}, direto
          no seu navegador — revise antes de salvar.
        </span>
        <input
          id="imagens-apostas"
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={Boolean(progresso)}
          onChange={(e) => {
            processar(e.target.files)
            e.target.value = ''
          }}
        />
      </label>

      {erros.length > 0 && (
        <ul role="alert" className="flex flex-col gap-1 text-sm text-destructive">
          {erros.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      {sucesso && (
        <p role="status" className="text-sm text-primary">
          {sucesso}
        </p>
      )}

      {rascunhos.length > 0 && (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium">Revise os jogos encontrados ({rascunhos.length})</p>
          <ul className="flex flex-col gap-2">
            {rascunhos.map((r, i) => {
              const numeros = parseNumeros(r.numerosTexto, jogo)
              const erro = validarNumeros(numeros, jogo)
              return (
                <li key={r.chave} className="flex flex-col gap-2 rounded-lg border bg-card p-3 sm:flex-row sm:items-center">
                  <Input
                    aria-label={`Nome do jogo ${i + 1}`}
                    value={r.nome}
                    onChange={(e) => atualizar(r.chave, 'nome', e.target.value)}
                    className="sm:w-48"
                  />
                  <Input
                    aria-label={`Dezenas do jogo ${i + 1}`}
                    value={r.numerosTexto}
                    onChange={(e) => atualizar(r.chave, 'numerosTexto', e.target.value)}
                    className="flex-1 font-mono"
                    aria-invalid={Boolean(erro)}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{numeros.length} dez.</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Descartar jogo ${i + 1}`}
                      onClick={() => setRascunhos((a) => a.filter((x) => x.chave !== r.chave))}
                    >
                      <X />
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="flex gap-2">
            <Button onClick={salvar}>Salvar {rascunhos.length} aposta(s)</Button>
            <Button variant="outline" onClick={() => setRascunhos([])}>
              Descartar tudo
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
