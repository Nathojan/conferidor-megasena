import type { Worker } from 'tesseract.js'
import type { Jogo, JogoLido } from '@/lib/jogos'

type RegraOcr = Pick<Jogo, 'universoMin' | 'universoMax' | 'sorteia'>

let workerPromise: Promise<Worker> | null = null
let fila: Promise<unknown> = Promise.resolve()

function obterWorker() {
  if (!workerPromise) {
    workerPromise = import('tesseract.js')
      .then(({ createWorker }) =>
        createWorker('eng', 1, {
          workerPath: '/tesseract/worker.min.js',
          corePath: '/tesseract',
          langPath: '/tesseract/lang',
        }),
      )
      .then(async (worker) => {
        await worker.setParameters({
          tessedit_char_whitelist: '0123456789 ',
          preserve_interword_spaces: '1',
        })
        return worker
      })
      .catch((e) => {
        workerPromise = null
        throw e
      })
  }
  return workerPromise
}

async function prepararImagem(arquivo: Blob) {
  const bitmap = await createImageBitmap(arquivo)
  const largura = Math.min(2400, Math.max(1400, bitmap.width))
  const escala = largura / bitmap.width
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * escala)
  canvas.height = Math.round(bitmap.height * escala)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return arquivo
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const dados = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const px = dados.data
  for (let i = 0; i < px.length; i += 4) {
    const cinza = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
    const v = cinza < 140 ? 0 : 255
    px[i] = px[i + 1] = px[i + 2] = v
    px[i + 3] = 255
  }
  ctx.putImageData(dados, 0, 0)
  return canvas
}

export function extrairJogosDoTexto(texto: string, regra: RegraOcr): JogoLido[] {
  const jogos: JogoLido[] = []
  for (const linha of texto.split(/\r?\n/)) {
    const tokens = linha.trim().split(/\s+/).filter(Boolean)
    const numeros = tokens.filter((t) => /^\d{1,2}$/.test(t)).map(Number)
    const validos = numeros.filter((n) => n >= regra.universoMin && n <= regra.universoMax)
    const unicos = Array.from(new Set(validos))
    if (unicos.length === regra.sorteia) {
      jogos.push({ nome: `Jogo ${jogos.length + 1}`, numeros: unicos.sort((a, b) => a - b) })
    }
  }
  return jogos
}

export function lerComTesseract(arquivo: Blob, regra: RegraOcr): Promise<JogoLido[]> {
  const tarefa = fila.then(async () => {
    const worker = await obterWorker()
    const imagem = await prepararImagem(arquivo)
    const { data } = await worker.recognize(imagem)
    return extrairJogosDoTexto(data.text, regra)
  })
  fila = tarefa.catch(() => undefined)
  return tarefa
}
