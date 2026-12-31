# Conferidor de Loterias

Aplicação web para cadastrar apostas de loterias, consultar o resultado oficial e conferir os acertos em um ranking organizado.

O projeto foi desenvolvido com Next.js e React e permite adicionar apostas pelo volante, por foto, por texto ou por arquivos `.txt` e `.csv`. Os dados ficam armazenados somente no navegador.

## Jogos disponíveis

- **Mega-Sena**
- **Quina**
- **Lotofácil**
- **Lotomania**
- **Timemania**
- **Dupla Sena**
- **Dia de Sorte**

Cada modalidade possui regras próprias de quantidade de dezenas e faixa de números.

## Funcionalidades

- Busca do último resultado ou de um concurso específico.
- Entrada manual do resultado sorteado.
- Conferência automática das apostas.
- Ranking das apostas por quantidade de acertos.
- Cadastro pelo volante interativo.
- Importação de fotos com OCR local via Tesseract.js.
- Importação de apostas por texto, `.txt` ou `.csv`.
- Bloqueio de apostas com as mesmas dezenas já cadastradas na modalidade, inclusive em lotes importados.
- Geração de uma surpresinha para os jogos compatíveis.
- Salvamento separado por modalidade com `localStorage`.
- Migração dos dados da versão anterior da Mega-Sena.
- Interface responsiva com tema visual próprio para cada jogo.

## Importação por texto

Use uma aposta por linha. As dezenas podem ser separadas por espaço, vírgula ou traço:

```text
05 12 23 34 45 56 # Bolão do trabalho
01-07-19-28-33-60
```

Arquivos `.csv`, `.txt` e `.tsv` também são aceitos na área de texto ou arquivo. O texto após `#` é usado como nome da aposta.

## Importação por foto

O OCR é executado no navegador e procura linhas que contenham a quantidade de dezenas sorteadas pela modalidade selecionada. Os resultados encontrados ficam em uma etapa de revisão antes de serem salvos.

A qualidade da leitura depende da nitidez da imagem e da legibilidade dos números. Recomenda-se revisar sempre os dados extraídos.

## Resultados oficiais

A aplicação consulta primeiro uma API comunitária que disponibiliza os resultados das Loterias CAIXA e, se ela estiver indisponível, tenta a API do portal oficial:

```text
https://loteriascaixa-api.herokuapp.com/api
https://servicebus2.caixa.gov.br/portaldeloterias/api
```

Também é possível inserir as dezenas sorteadas manualmente. A API comunitária é um serviço de terceiros, sem vínculo oficial com a CAIXA; confirme os resultados no portal oficial.

> **Observação:** este é um projeto independente, sem afiliação ou endosso da CAIXA. Ele não confere prêmios especiais como time do coração da Timemania, mês da sorte do Dia de Sorte ou o segundo sorteio da Dupla Sena. Confira sempre o resultado e as regras no [site oficial da CAIXA](https://loterias.caixa.gov.br/).

## Tecnologias

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Tesseract.js
- Base UI
- Lucide React
- Vercel Analytics

## Pré-requisitos

- Node.js 20.9 ou superior
- npm, pnpm ou yarn

## Executando localmente

Com npm:

```bash
npm ci
npm run dev
```

Com pnpm:

```bash
pnpm install
pnpm dev
```

Acesse `http://localhost:3000`.

## Scripts disponíveis

```bash
npm run dev
npm run build
npm run start
```

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera a versão otimizada de produção |
| `npm run start` | Inicia o servidor com o build de produção |

## Estrutura principal

```text
app/
  api/resultado/route.ts  # API interna de consulta dos resultados
  layout.tsx              # Layout global e metadados
  page.tsx                # Página principal
components/               # Volante, entrada, ranking e interface
lib/
  arquivo-apostas.ts      # Conversão de arquivos TXT/CSV
  jogos.ts                # Regras e regras de conferência
  local-store.ts          # Persistência no navegador
  ocr-local.ts            # Processamento de imagens
  resultado-oficial.ts    # Consulta às APIs oficiais
public/
  tesseract/              # Arquivos locais do OCR
```

## Privacidade e armazenamento

Apostas, resultados e jogo selecionado são guardados no `localStorage` deste navegador. Nenhuma aposta é enviada a um servidor.

Limpar os dados do site ou do navegador remove as apostas e resultados salvos. As consultas oficiais passam pela rota `/api/resultado` no servidor da aplicação.
