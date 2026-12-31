const DELIMITADORES = new Set([';', ',', '\t'])

function dividirCampos(linha: string): string[] {
  const campos: string[] = []
  let atual = ''
  let dentroAspas = false
  for (let i = 0; i < linha.length; i++) {
    const c = linha[i]
    if (c === '"') {
      if (dentroAspas && linha[i + 1] === '"') {
        atual += '"'
        i++
      } else dentroAspas = !dentroAspas
      continue
    }
    if (!dentroAspas && DELIMITADORES.has(c)) {
      campos.push(atual)
      atual = ''
      continue
    }
    atual += c
  }
  campos.push(atual)
  return campos
}

function linhaCsvParaAposta(linha: string): { numeros: string[]; nome: string } {
  const numeros: string[] = []
  const nomes: string[] = []
  for (const campo of dividirCampos(linha)) {
    const limpo = campo.trim()
    if (!limpo) continue
    if (/^\d{1,2}(?:[\s\-/,]+\d{1,2})*$/.test(limpo)) numeros.push(...limpo.split(/[\s\-/,]+/))
    else nomes.push(limpo)
  }
  return { numeros, nome: nomes.join(' ') }
}

/**
 * Converte um arquivo .txt ou .csv para o formato de uma aposta por linha.
 * Aceita dezenas separadas por espaço, vírgula, ponto e vírgula, tab ou traço,
 * numa única coluna ou em colunas; o texto não numérico da linha vira o nome da aposta.
 */
export function converterArquivoParaLinhas(conteudo: string): { linhas: string[]; ignoradas: number } {
  const linhas: string[] = []
  let ignoradas = 0
  for (const bruta of conteudo.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const linha = bruta.trim()
    if (!linha || linha.startsWith('#')) continue
    if (linha.includes('#')) {
      linhas.push(linha)
      continue
    }
    const pareceCsv = /[;,\t"]/.test(linha)
    if (!pareceCsv) {
      linhas.push(linha)
      continue
    }
    const { numeros, nome } = linhaCsvParaAposta(linha)
    if (!numeros.length) {
      ignoradas++
      continue
    }
    linhas.push(nome ? `${numeros.join(' ')} # ${nome}` : numeros.join(' '))
  }
  return { linhas, ignoradas }
}
