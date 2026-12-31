import type { Worker } from 'tesseract.js'
import type { Jogo, JogoLido } from '@/lib/jogos'

type RegraOcr = Pick<Jogo, 'min' | 'max' | 'universoMin' | 'universoMax'>
type Circulo = { x: number; y: number; diametro: number }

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
  if (!ctx) {
    bitmap.close()
    return arquivo
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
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

function detectarCirculos(imagem: HTMLCanvasElement): Circulo[] {
  const ctx = imagem.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []

  const { data, width, height } = ctx.getImageData(0, 0, imagem.width, imagem.height)
  const tamanho = width * height
  const visitados = new Uint8Array(tamanho)
  const fila = new Uint32Array(tamanho)
  const minimo = width * 0.065
  const maximo = width * 0.13
  const circulos: Circulo[] = []

  for (let inicio = 0; inicio < tamanho; inicio++) {
    if (visitados[inicio] || data[inicio * 4] < 128) continue

    let inicioFila = 0
    let fimFila = 0
    fila[fimFila++] = inicio
    visitados[inicio] = 1
    let minX = width
    let minY = height
    let maxX = 0
    let maxY = 0
    let area = 0

    while (inicioFila < fimFila) {
      const indice = fila[inicioFila++]
      const x = indice % width
      const y = (indice - x) / width
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
      area++

      const esquerda = Math.max(0, x - 1)
      const direita = Math.min(width - 1, x + 1)
      const topo = Math.max(0, y - 1)
      const base = Math.min(height - 1, y + 1)
      for (let vizinhoY = topo; vizinhoY <= base; vizinhoY++) {
        const linha = vizinhoY * width
        for (let vizinhoX = esquerda; vizinhoX <= direita; vizinhoX++) {
          const vizinho = linha + vizinhoX
          if (!visitados[vizinho] && data[vizinho * 4] >= 128) {
            visitados[vizinho] = 1
            fila[fimFila++] = vizinho
          }
        }
      }
    }

    const largura = maxX - minX + 1
    const altura = maxY - minY + 1
    const densidade = area / (largura * altura)
    if (
      largura >= minimo &&
      largura <= maximo &&
      altura >= minimo &&
      altura <= maximo &&
      largura / altura >= 0.8 &&
      largura / altura <= 1.2 &&
      densidade >= 0.04 &&
      densidade <= 0.4
    ) {
      circulos.push({
        x: (minX + maxX) / 2,
        y: (minY + maxY) / 2,
        diametro: (largura + altura) / 2,
      })
    }
  }

  return circulos
}

function agruparCirculos(imagem: HTMLCanvasElement): Circulo[][] {
  const circulos = detectarCirculos(imagem).sort((a, b) => a.y - b.y)
  if (!circulos.length) return []

  const linhas: { y: number; diametro: number; circulos: Circulo[] }[] = []
  for (const circulo of circulos) {
    const linha = linhas[linhas.length - 1]
    if (!linha || Math.abs(circulo.y - linha.y) > Math.min(circulo.diametro, linha.diametro) * 0.5) {
      linhas.push({ y: circulo.y, diametro: circulo.diametro, circulos: [circulo] })
      continue
    }
    linha.circulos.push(circulo)
    linha.y = linha.circulos.reduce((soma, c) => soma + c.y, 0) / linha.circulos.length
  }

  const grupos: Circulo[][] = []
  let ultimaLinhaY: number | null = null
  const diametroMedio = circulos.reduce((soma, c) => soma + c.diametro, 0) / circulos.length
  for (const linha of linhas) {
    if (ultimaLinhaY === null || linha.y - ultimaLinhaY > diametroMedio * 2) grupos.push([])
    grupos[grupos.length - 1].push(...linha.circulos.sort((a, b) => a.x - b.x))
    ultimaLinhaY = linha.y
  }
  return grupos
}

function criarImagemDeDezenas(imagem: HTMLCanvasElement, circulos: Circulo[]): HTMLCanvasElement {
  const diametro = circulos.reduce((soma, c) => soma + c.diametro, 0) / circulos.length
  const larguraRecorte = Math.max(1, Math.round(diametro * 0.64))
  const alturaRecorte = Math.max(1, Math.round(diametro * 0.5))
  const larguraCelula = Math.round(diametro * 0.9)
  const alturaCelula = Math.round(diametro * 0.7)
  const espaco = Math.round(diametro * 0.2)
  const folha = document.createElement('canvas')
  folha.width = circulos.length * larguraCelula + (circulos.length - 1) * espaco
  folha.height = alturaCelula
  const folhaCtx = folha.getContext('2d')
  const recorte = document.createElement('canvas')
  recorte.width = larguraRecorte
  recorte.height = alturaRecorte
  const recorteCtx = recorte.getContext('2d', { willReadFrequently: true })
  if (!folhaCtx || !recorteCtx) return imagem

  folhaCtx.fillStyle = '#fff'
  folhaCtx.fillRect(0, 0, folha.width, folha.height)
  circulos.forEach((circulo, i) => {
    recorteCtx.drawImage(
      imagem,
      Math.round(circulo.x - larguraRecorte / 2),
      Math.round(circulo.y - alturaRecorte / 2),
      larguraRecorte,
      alturaRecorte,
      0,
      0,
      larguraRecorte,
      alturaRecorte,
    )
    const dados = recorteCtx.getImageData(0, 0, larguraRecorte, alturaRecorte)
    for (let p = 0; p < dados.data.length; p += 4) {
      const invertido = 255 - dados.data[p]
      dados.data[p] = dados.data[p + 1] = dados.data[p + 2] = invertido
      dados.data[p + 3] = 255
    }
    recorteCtx.putImageData(dados, 0, 0)
    folhaCtx.drawImage(recorte, i * (larguraCelula + espaco), 0, larguraCelula, alturaCelula)
  })
  return folha
}

function detectarFaixasDeTexto(imagem: HTMLCanvasElement): { inicio: number; fim: number }[] {
  const ctx = imagem.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []

  const { data, width, height } = ctx.getImageData(0, 0, imagem.width, imagem.height)
  const minimoPixels = Math.max(12, Math.round(width * 0.01))
  const minimoAltura = Math.max(8, Math.round(width * 0.008))
  const maximoAltura = Math.round(width * 0.12)
  const faixas: { inicio: number; fim: number }[] = []
  let inicio: number | null = null
  let fim = 0

  for (let y = 0; y < height; y++) {
    let pixelsEscuros = 0
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4] < 128) pixelsEscuros++
    }

    if (pixelsEscuros >= minimoPixels) {
      if (inicio === null) inicio = y
      fim = y
    } else if (inicio !== null && y - fim > 3) {
      const altura = fim - inicio + 1
      if (altura >= minimoAltura && altura <= maximoAltura) faixas.push({ inicio, fim })
      inicio = null
    }
  }

  if (inicio !== null) {
    const altura = fim - inicio + 1
    if (altura >= minimoAltura && altura <= maximoAltura) faixas.push({ inicio, fim })
  }
  return faixas
}

function recortarFaixa(imagem: HTMLCanvasElement, faixa: { inicio: number; fim: number }): HTMLCanvasElement {
  const margem = Math.round(imagem.width * 0.012)
  const topo = Math.max(0, faixa.inicio - margem)
  const base = Math.min(imagem.height, faixa.fim + margem + 1)
  const recorte = document.createElement('canvas')
  recorte.width = imagem.width
  recorte.height = base - topo
  const ctx = recorte.getContext('2d')
  if (!ctx) return imagem
  ctx.drawImage(imagem, 0, topo, imagem.width, recorte.height, 0, 0, imagem.width, recorte.height)
  return recorte
}

export function extrairJogosDoTexto(texto: string, regra: RegraOcr): JogoLido[] {
  const jogos: JogoLido[] = []
  for (const linha of texto.split(/\r?\n/)) {
    const tokens = linha.trim().split(/\s+/).filter(Boolean)
    const numeros = tokens.filter((t) => /^\d{1,2}$/.test(t)).map(Number)
    const validos = numeros.filter((n) => n >= regra.universoMin && n <= regra.universoMax)
    const unicos = Array.from(new Set(validos))
    if (unicos.length >= regra.min && unicos.length <= regra.max) {
      jogos.push({ nome: `Jogo ${jogos.length + 1}`, numeros: unicos.sort((a, b) => a - b) })
    }
  }
  return jogos
}

export function lerComTesseract(arquivo: Blob, regra: RegraOcr): Promise<JogoLido[]> {
  const tarefa = fila.then(async () => {
    const worker = await obterWorker()
    const imagem = await prepararImagem(arquivo)
    if (imagem instanceof HTMLCanvasElement) {
      const { PSM } = await import('tesseract.js')
      const grupos = agruparCirculos(imagem)
      if (grupos.length) {
        await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_LINE })
        const jogos: JogoLido[] = []
        try {
          for (const circulos of grupos) {
            const { data } = await worker.recognize(criarImagemDeDezenas(imagem, circulos))
            const jogo = extrairJogosDoTexto(data.text, regra).find((lido) => lido.numeros.length === circulos.length)
            if (!jogo) {
              jogos.length = 0
              break
            }
            jogos.push({ ...jogo, nome: `Jogo ${jogos.length + 1}` })
          }
        } finally {
          await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO })
        }
        if (jogos.length) return jogos
      }

      const faixas = detectarFaixasDeTexto(imagem)
      if (faixas.length) {
        await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_LINE })
        const jogos: JogoLido[] = []
        try {
          for (const faixa of faixas) {
            const { data } = await worker.recognize(recortarFaixa(imagem, faixa))
            for (const jogo of extrairJogosDoTexto(data.text, regra)) {
              jogos.push({ ...jogo, nome: `Jogo ${jogos.length + 1}` })
            }
          }
        } finally {
          await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO })
        }
        if (jogos.length) return jogos
      }
    }
    const { data } = await worker.recognize(imagem)
    return extrairJogosDoTexto(data.text, regra)
  })
  fila = tarefa.catch(() => undefined)
  return tarefa
}
