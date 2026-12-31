'use client'

import type { Jogo } from '@/lib/jogos'
import type { ResultadoAdicao } from '@/lib/local-store'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ImageImport } from '@/components/image-import'
import { ManualEntry } from '@/components/manual-entry'
import { VolanteEntry } from '@/components/volante-entry'

type Props = {
  jogo: Jogo
  onAdicionar: (apostas: { nome: string; numeros: number[] }[]) => ResultadoAdicao
}

export function BetInput({ jogo, onAdicionar }: Props) {
  return (
    <section aria-labelledby="adicionar-titulo" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="adicionar-titulo" className="text-2xl font-bold tracking-tight">
          Adicionar apostas
        </h2>
        <p className="text-sm text-muted-foreground">{jogo.detalhe}.</p>
      </div>
      <Tabs defaultValue="volante" className="flex flex-col gap-4">
        <TabsList className="h-10 w-full bg-muted">
          <TabsTrigger value="volante">Volante</TabsTrigger>
          <TabsTrigger value="foto">Por foto</TabsTrigger>
          <TabsTrigger value="digitar">Texto ou CSV</TabsTrigger>
        </TabsList>
        <TabsContent value="volante">
          <VolanteEntry jogo={jogo} onAdicionar={onAdicionar} />
        </TabsContent>
        <TabsContent value="foto">
          <ImageImport jogo={jogo} onAdicionar={onAdicionar} />
        </TabsContent>
        <TabsContent value="digitar">
          <ManualEntry jogo={jogo} onAdicionar={onAdicionar} />
        </TabsContent>
      </Tabs>
    </section>
  )
}
