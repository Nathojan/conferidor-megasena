'use client'

import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function BetActions({ nome, onRemover }: { nome: string; onRemover: () => void }) {
  return (
    <Button variant="ghost" size="icon" aria-label={`Remover ${nome}`} onClick={onRemover}>
      <Trash2 />
    </Button>
  )
}

export function ClearAllButton({ onLimpar }: { onLimpar: () => void }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        if (confirm('Remover todas as apostas deste navegador?')) onLimpar()
      }}
    >
      Limpar tudo
    </Button>
  )
}
