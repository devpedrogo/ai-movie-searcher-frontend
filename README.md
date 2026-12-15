# 🎬 AI Movie Searcher — Frontend

Interface web moderna para descobrir **filmes e séries** por meio de busca inteligente assistida por IA.

O projeto foi desenvolvido com **Angular 21**, **Angular Material**, **RxJS** e **Server-Side Rendering (SSR)**. A experiência é composta por uma busca central, estados de carregamento e ausência de resultados, além de um grid responsivo com pôsteres, avaliações, sinopse e ano de lançamento.

🌐 **Aplicação em produção:** [https://ai-movie-searcher-frontend.vercel.app/](https://ai-movie-searcher-frontend.vercel.app/)

---

## ✨ Visão geral

O frontend permite que o usuário:

- 🔎 Pesquise filmes ou séries pelo título.
- 🤖 Envie descrições em linguagem natural para a busca inteligente com IA.
- 🎞️ Visualize filmes e séries em um catálogo responsivo.
- ⭐ Consulte a nota média recebida pelo título.
- 🖼️ Veja pôsteres fornecidos pelo TMDB.
- ⚠️ Identifique estados de carregamento, erro e nenhum resultado.

As buscas são realizadas por meio de um backend separado, executado em `http://localhost:8080`. O frontend não contém chaves ou integrações diretas do TMDB.

---

## 🧠 Como a busca funciona

```mermaid
flowchart LR
    A[Usuário] -->|Texto ou descrição| B[Componente App]
    B -->|Prompt| C[MovieService]
    C -->|GET /api/search/ai| D[Backend externo com IA]
    D -->|Resultado TMDB| C
    C -->|Observable| B
    B -->|Renderização reativa| E[Cards de filmes e séries]
```

### Fluxo de pesquisa

1. O usuário informa um título ou uma descrição no campo de busca.
2. O componente principal valida o texto e impede pesquisas vazias.
3. `MovieService.searchWithAi()` envia o conteúdo como parâmetro `prompt`.
4. O backend interpreta a solicitação e consulta o catálogo.
5. A resposta é convertida no modelo `TmdbSearchResponse`.
6. O Angular atualiza o grid de resultados ou apresenta o estado vazio.
7. O RXJS finaliza o estado de carregamento independentemente do resultado da chamada.

---

## 🏗️ Arquitetura

O projeto segue uma arquitetura Angular baseada em componentes, serviços e modelos tipados:

```text
src/
├── index.html
├── main.ts                 # Inicialização no navegador
├── main.server.ts          # Inicialização para SSR
├── server.ts               # Servidor Express responsável pelo SSR
├── styles.scss             # Estilos globais e tema Angular Material
└── app/
    ├── app.ts              # Componente principal e estado da interface
    ├── app.html            # Template da página de busca
    ├── app.scss            # Estilos do componente
    ├── app.config.ts       # Providers do navegador
    ├── app.config.server.ts# Configuração para SSR
    ├── app.routes.ts       # Rotas da aplicação
    ├── app.routes.server.ts# Estratégia de renderização do servidor
    ├── components/
    │   ├── search-bar/          # Entrada de busca e evento de pesquisa
    │   ├── loading-indicator/   # Indicador de carregamento
    │   ├── media-results/       # Grid e estado sem resultados
    │   └── media-card/          # Cartão individual de filme ou série
    ├── models/
    │   └── movie-model.ts  # Contratos TypeScript para filmes e séries
    └── services/
        └── movie-service.ts# Comunicação HTTP com o backend
```

### Responsabilidades

| Camada | Responsabilidade |
|---|---|
| `App` | Orquestra a busca e controla os estados de carregamento e resultados |
| `SearchBar` | Entrada de texto e emissão da solicitação de busca |
| `LoadingIndicator` | Apresentação do estado de carregamento |
| `MediaResults` | Exibição da grade e do estado sem resultados |
| `MediaCard` | Apresentação dos detalhes de um filme ou série |
| `MovieService` | Construção das requisições HTTP e comunicação com o backend |
| `MovieModel` | Tipagem da resposta da API e dos itens de mídia |
| Angular Router | Estrutura preparada para expansão de páginas e rotas |
| Angular SSR | Renderização no servidor com Express e hidratação no navegador |
| Angular Material | Ícones e indicador de progresso |

---

## 🛠️ Tecnologias e ferramentas

- 🅰️ **Angular 21.2**
- 🧩 **TypeScript 5.9**
- 🎨 **Angular Material 21** e **Angular CDK**
- 🌊 **RxJS 7.8**
- 🖥️ **Angular SSR**
- 🚂 **Express 5**
- 🎭 **SCSS**
- 🧪 **Vitest** e **Angular Unit Test Builder**
- 📦 **npm 11**

---

## 🔌 Integração com o backend

### Endereço padrão

```text
http://localhost:8080
```

A URL base é configurada em [src/app/services/movie-service.ts](src/app/services/movie-service.ts).

### Busca inteligente com IA

```http
GET /api/search/ai?prompt={texto}
```

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---:|---|
| `prompt` | `string` | Sim | Título ou descrição em linguagem natural |

Exemplo:

```http
GET http://localhost:8080/api/search/ai?prompt=filme de ficcao cientifica com viagem no tempo
```

### Busca normal

O serviço também expõe uma busca direta ao catálogo:

```http
GET /api/search/normal?query={titulo}&year={ano_opcional}
```

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---:|---|
| `query` | `string` | Sim | Texto da pesquisa |
| `year` | `string` | Não | Ano de lançamento |

---

## 📦 Modelo de dados

A interface espera uma resposta semelhante a:

```json
{
  "page": 1,
  "results": [
    {
      "id": 123,
      "media_type": "movie",
      "overview": "Sinopse do título",
      "poster_path": "/exemplo.jpg",
      "vote_average": 8.4,
      "release_date": "2025-01-01",
      "displayTitle": "Título exibido",
      "displayDate": "2025-01-01"
    }
  ],
  "total_pages": 1,
  "total_results": 1
}
```

Os contratos estão definidos em [src/app/models/movie-model.ts](src/app/models/movie-model.ts).

### Campos principais

| Campo | Uso |
|---|---|
| `id` | Identificador do título |
| `media_type` | Diferencia filme de série |
| `displayTitle` | Nome que será exibido no card |
| `displayDate` | Data usada para calcular o ano |
| `poster_path` | Caminho do pôster no TMDB |
| `overview` | Sinopse do conteúdo |
| `vote_average` | Nota média exibida na interface |

Caso `poster_path` não seja informado, um pôster placeholder é gerado automaticamente pela interface.

---

## 🚀 Pré-requisitos

Antes de executar o projeto, instale:

- [Node.js](https://nodejs.org/) compatível com Angular 21: recomendado **20.19+** ou **22.12+**
- npm
- Angular CLI
- Backend disponível em `http://localhost:8080`

Instalação global opcional do Angular CLI:

```bash
npm install -g @angular/cli
```

---

## 📥 Instalação

Clone o repositório e acesse o diretório:

```bash
git clone https://github.com/devpedrogo/ai-movie-searcher-frontend.git
cd ai-movie-searcher-frontend
```

Instale as dependências:

```bash
npm install
```

---

## ▶️ Executando em desenvolvimento

Inicie a aplicação Angular:

```bash
npm start
```

Por padrão, ela ficará disponível em:

```text
http://localhost:4200
```

Para iniciar com o Angular CLI diretamente:

```bash
npm run ng -- serve
```

> ⚠️ O frontend espera que o backend esteja ativo na porta `8080`. Sem o backend, as buscas poderão falhar com uma mensagem de erro de conexão.

---

## 🖥️ Build e SSR

### Build de produção

```bash
npm run build
```

Os artefatos serão armazenados em `dist/`.

### Build em modo watch

```bash
npm run watch
```

### Executar a aplicação SSR

Após gerar o build:

```bash
npm run serve:ssr:ai-movie-searcher-frontend
```

Por padrão, o servidor Node/Express escuta na porta `4000`. Outra porta pode ser definida pela variável de ambiente `PORT`:

**PowerShell**

```powershell
$env:PORT="4000"
npm run serve:ssr:ai-movie-searcher-frontend
```

**Windows CMD**

```cmd
set PORT=4000
npm run serve:ssr:ai-movie-searcher-frontend
```

---

## ☁️ Deploy na Vercel

A aplicação está publicada na Vercel em:

### 🌐 [https://ai-movie-searcher-frontend.vercel.app/](https://ai-movie-searcher-frontend.vercel.app/)

O deploy utiliza o repositório `devpedrogo/ai-movie-searcher-frontend` e deve ser configurado com as opções padrão de um projeto Angular.

### Configuração recomendada

| Configuração | Valor |
|---|---|
| Framework Preset | Angular |
| Branch de produção | `main` |
| Build Command | `npm run build` |
| Install Command | `npm install` |
| Node.js | Versão compatível com Angular 21 |

### Deploy a partir da Vercel

1. Acesse o painel da [Vercel](https://vercel.com/).
2. Selecione **Add New → Project**.
3. Importe o repositório `devpedrogo/ai-movie-searcher-frontend`.
4. Confirme o framework Angular detectado automaticamente.
5. Execute o deploy.
6. Configure o domínio ou utilize a URL gerada pela Vercel.

O projeto também pode ser atualizado a partir do CLI:

```bash
npm install -g vercel
vercel login
vercel
```

Para publicar diretamente em produção:

```bash
vercel --prod
```

### Backend em produção

O serviço atual aponta para `http://localhost:8080`:

```ts
private apiUrl = 'http://localhost:8080/api/search';
```

Essa URL funciona apenas no ambiente local da máquina que executa o frontend. Para que o deploy da Vercel realize buscas, o backend precisa estar disponível publicamente em uma URL HTTPS e o frontend precisa apontar para ela.

Exemplo:

```ts
private apiUrl = 'https://api.exemplo.com/api/search';
```

Também é necessário liberar a origem da Vercel nas configurações CORS do backend:

```text
https://ai-movie-searcher-frontend.vercel.app
```

Para uma configuração mais segura e flexível, recomenda-se substituir o endereço fixo por uma variável de ambiente ou por um arquivo de configuração por ambiente.

---

## 🧪 Testes

O projeto utiliza o Vitest como executor de testes através do builder de testes do Angular.

Execute todos os testes unitários:

```bash
npm test -- --watch=false
```

Os testes ficam próximos aos arquivos da funcionalidade:

- [src/app/app.spec.ts](src/app/app.spec.ts)
- Testes unitários dos componentes em `src/app/components/`
- [src/app/services/movie-service.spec.ts](src/app/services/movie-service.spec.ts)

Os testes cobrem a validação e envio da busca, estados de carregamento e erro, resultados vazios, renderização dos cards, pôsteres e dados de filmes e séries. O serviço é testado quanto aos endpoints, parâmetros opcionais, respostas e erros HTTP.

---

## 🎨 Interface

A experiência visual possui:

- Fundo escuro com gradiente radial.
- Hero centralizado antes da primeira pesquisa.
- Barra de busca arredondada com efeito de vidro.
- Spinner durante a requisição.
- Grid responsivo adaptado ao tamanho da tela.
- Cards com pôster, tipo de mídia, avaliação e sinopse.
- Estados diferentes para carregamento, erro e ausência de resultados.
- Ajuste da seção inicial após iniciar uma pesquisa.

Os estilos principais estão em [src/app/app.scss](src/app/app.scss), enquanto os estilos globais e o tema do Angular Material estão em [src/styles.scss](src/styles.scss).

---

## 🌐 Configuração SSR e hidratação

A aplicação usa uma configuração híbrida do Angular:

- `main.ts` inicializa a aplicação no navegador.
- `main.server.ts` inicializa a aplicação no servidor.
- `app.config.ts` registra roteamento, HTTP com Fetch e hidratação.
- `app.config.server.ts` adiciona o provedor de renderização no servidor.
- `app.routes.server.ts` define que todas as rotas utilizam prerenderização.
- `server.ts` utiliza Express 5 para servir arquivos estáticos e processar a resposta Angular.

---

## 📂 Scripts disponíveis

| Comando | Função |
|---|---|
| `npm start` | Inicia o servidor de desenvolvimento Angular |
| `npm run build` | Gera o build de produção com SSR |
| `npm run watch` | Gera o build continuamente em modo desenvolvimento |
| `npm test` | Executa os testes unitários |
| `npm run ng -- <comando>` | Encaminha comandos ao Angular CLI |
| `npm run serve:ssr:ai-movie-searcher-frontend` | Executa a aplicação SSR compilada |

---

## 🔧 Personalização

### Alterar a URL do backend

Edite o atributo `apiUrl` em [src/app/services/movie-service.ts](src/app/services/movie-service.ts):

```ts
private apiUrl = 'http://localhost:8080/api/search';
```

Para outros ambientes, pode ser interessante substituí-lo por uma variável de ambiente ou por um proxy configurado no Angular.

### Alterar o tema ou as cores

- Estilos globais: [src/styles.scss](src/styles.scss)
- Estilos da página: [src/app/app.scss](src/app/app.scss)
- Tema Material: configurado em [src/styles.scss](src/styles.scss)

---

## ⚠️ Observações importantes

- A interface depende de um backend externo.
- Em desenvolvimento, o backend é esperado na porta `8080`.
- Na produção da Vercel, o frontend precisa apontar para um backend público acessível por HTTPS.
- A URL atual está definida diretamente no código e não utiliza variáveis de ambiente.
- Pôsteres são carregados diretamente do TMDB a partir da URL base `https://image.tmdb.org/t/p/w500`.
- O placeholder usa `via.placeholder.com` quando não existe pôster.
- Atualmente, a pesquisa inteligente é acionada pela interface principal.
- A busca normal existe no serviço, mas ainda não possui um seletor próprio na tela.
- Todas as chamadas utilizam `HttpClient` com suporte a Fetch.

---

## 🧭 Possíveis evoluções

- 🔐 Configuração de ambiente por `environment.ts`.
- 🌍 Proxy de desenvolvimento para evitar CORS.
- 🔄 Paginação e carregamento infinito.
- 🔎 Alternância entre busca normal e busca com IA.
- 📱 Melhorias adicionais de responsividade e acessibilidade.
- 🎬 Tela de detalhes de filme ou série.
- 📚 Histórico de buscas e favoritos.
- ⏳ Cancelamento de requisições com `switchMap`.
- 🧪 Ampliar a cobertura com testes de navegação e integração com o backend.

---

## 📚 Documentação relacionada

- [Angular](https://angular.dev/)
- [Angular CLI](https://angular.dev/tools/cli)
- [Angular Material](https://material.angular.dev/)
- [Angular SSR](https://angular.dev/guide/ssr)
- [RxJS](https://rxjs.dev/)
- [Vitest](https://vitest.dev/)
- [The Movie Database — TMDB](https://www.themoviedb.org/)

---

## 👨‍💻 Autor

Projeto mantido por **devpedrogo**.

Repositório:

- [devpedrogo/ai-movie-searcher-frontend](https://github.com/devpedrogo/ai-movie-searcher-frontend)
