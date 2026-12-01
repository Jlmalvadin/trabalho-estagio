# Documentação técnica — Descubra Piauí

Referente ao código do `main` em 01/12/2026.

## 1. Visão geral

Aplicação web que mostra pontos turísticos do Piauí em um mapa. O MVP tem duas partes:

- **Pública, somente leitura:** página inicial (`/`) e mapa (`/mapa`) com abas, lista, busca,
  filtro por categoria e popup.
- **Administrativa, apenas local:** `/admin`, para listar, criar, editar e excluir pontos. Só existe
  quando `MODO_LOCAL=true`.

Os dados ficam em `data/points.json`: 121 pontos, sendo 95 publicados (29 em Teresina e 66 no
restante do estado) e 26 rascunhos.

## 2. Arquitetura

```mermaid
flowchart LR
  subgraph Navegador
    Home["/ (página inicial)"]
    Mapa["/mapa: page.tsx"]
    Sidebar["Sidebar.tsx"]
    Map["Map.tsx (Leaflet)"]
    Forms["Admin: novo e editar"]
    Excluir["Admin: botão Excluir"]
  end

  subgraph Servidor["Servidor Next.js"]
    API["/api/points: route.ts"]
    Telas["Admin: dashboard e lista"]
    Leitura["lib/pointsServer.ts"]
    Modo["lib/localMode.ts"]
    Valida["lib/validatePoint.ts"]
    Geo["lib/geocode.ts"]
  end

  JSON[("data/points.json")]
  OSM["Imagens do mapa (OpenStreetMap)"]
  Nominatim["API Nominatim"]
  GMaps["Google Maps (link externo)"]

  Home --> Mapa
  Mapa --> Sidebar
  Mapa --> Map
  Mapa -- "GET" --> API
  Forms -- "GET, POST, PUT" --> API
  Excluir -- "DELETE" --> API
  API --> Modo
  API --> Valida
  API --> Geo
  API <--> JSON
  Telas --> Leitura --> JSON
  Geo --> Nominatim
  Map --> OSM
  Map -. "popup" .-> GMaps
```

O login (`/admin/login`) usa Firebase Authentication, mas não está configurado e não protege as
demais telas. No modo local, `/admin` redireciona direto para o dashboard.

## 3. Estrutura de pastas

```text
trabalho-estagio/
├── README.md
└── DescubraPiaui/
    ├── app/
    │   ├── page.tsx            página inicial
    │   ├── layout.tsx          layout raiz e metadados
    │   ├── globals.css         estilos globais e ajustes do Leaflet
    │   ├── mapa/page.tsx       estado do mapa: aba, busca, categoria, seleção
    │   ├── admin/
    │   │   ├── layout.tsx      retorna 404 fora do modo local
    │   │   ├── page.tsx        redireciona para o dashboard
    │   │   ├── login/          tela de login (Firebase)
    │   │   ├── dashboard/      totais por categoria
    │   │   └── points/         lista, new/ e [id]/edit/
    │   │       └── DeletePointButton.tsx  botão Excluir com confirmação
    │   └── api/points/route.ts API (GET, POST, PUT, DELETE)
    ├── components/
    │   ├── Map.tsx             mapa, marcadores e agrupamento
    │   └── Sidebar.tsx         abas, busca, categorias e lista
    ├── lib/
    │   ├── filterPoints.ts     busca e filtro por categoria
    │   ├── popupContent.ts     HTML do popup
    │   ├── formatAddress.ts    endereço completo exibido no popup
    │   ├── escapeHtml.ts       escape contra XSS
    │   ├── validatePoint.ts    validação da API
    │   ├── localMode.ts        leitura de MODO_LOCAL
    │   ├── geocode.ts          endereço para coordenadas
    │   ├── nominatimThrottle.ts intervalo global entre chamadas ao Nominatim
    │   ├── pointsServer.ts     leitura dos dados no servidor
    │   ├── driveUtils.ts       URLs de imagens do Google Drive
    │   └── firebase.ts         inicialização do Firebase
    ├── types/index.ts          tipos, categorias e regra das abas
    ├── data/points.json        dados
    ├── tests/                  testes automatizados (Vitest)
    ├── docs/                   documentação
    ├── scripts/                script de migração antigo (não funcional)
    ├── public/                 arquivos estáticos
    ├── CHANGELOG.md            histórico de mudanças
    └── FIREBASE.md             situação e configuração do login
```

## 4. Tecnologias

| Tecnologia | Versão instalada | Uso |
|---|---|---|
| Next.js (App Router) | 16.4.6 | Páginas e API |
| React / React DOM | 19.3.1 | Interface |
| TypeScript | 5.9.3 | Tipagem |
| Tailwind CSS | 4.1.17 | Estilos |
| Leaflet | 1.9.4 | Mapa |
| Leaflet.markercluster | 1.5.3 | Agrupamento de marcadores |
| Firebase | 12.5.0 | Tela de login |
| ESLint | 9.39.1 | Análise estática |
| Vitest | 4.1.12 | Testes |
| jsdom | 31.0.1 | Testes do popup |

`react-leaflet` 5.0.0 está instalado, mas o código usa o Leaflet diretamente.

**Node.js:** o Next.js aceita 20.9 ou superior; para rodar os testes, o jsdom exige 22.22.2 ou
superior na linha 22, 24.15.0 ou superior na linha 24, ou 26+. O projeto foi testado com 24.16.0.

## 5. Fluxo de dados

### Consulta pública

```mermaid
sequenceDiagram
  participant U as Usuário
  participant P as /mapa
  participant A as /api/points
  participant D as points.json
  U->>P: abre o mapa
  P->>A: GET /api/points
  A->>D: lê o arquivo
  A-->>P: somente pontos publicados
  P->>P: separa por aba, aplica busca e categoria
  P-->>U: mesma lista na barra lateral e nos marcadores
  U->>P: clica em um card
  P-->>U: aproxima o mapa e abre o popup
```

- A API é chamada uma vez ao abrir o mapa. Abas, busca e categoria filtram no navegador.
- Um ponto sem o campo `city` é considerado de Teresina (aba "Teresina").
- `/mapa?regiao=piaui` abre direto na aba "Explore o Piauí".

### Escrita (somente modo local)

1. O formulário envia JSON para a API.
2. A API confere o modo local e valida os dados.
3. Sem latitude e longitude, consulta o Nominatim (na ordem: endereço, CEP, bairro), com no
   mínimo 1100 ms entre o início de quaisquer duas requisições do processo. Na
   edição, a consulta só ocorre se o endereço for enviado e o ponto estiver sem coordenadas.
4. Regrava `data/points.json`.

## 6. Rotas

### Páginas

| Rota | Conteúdo | Fora do modo local |
|---|---|---|
| `/` | Página inicial | Disponível |
| `/mapa` | Mapa | Disponível |
| `/admin` | Redireciona para o dashboard | 404 |
| `/admin/login` | Login Firebase (não configurado) | 404 |
| `/admin/dashboard` | Totais | 404 |
| `/admin/points` | Lista com Editar e Excluir (pede confirmação) | 404 |
| `/admin/points/new` | Novo ponto | 404 |
| `/admin/points/[id]/edit` | Edição | 404 |

### API `/api/points`

| Método | Parâmetros | Fora do modo local |
|---|---|---|
| GET | `q`, `category`, `all=true` | Permitido sem `all=true`; com ele, 403 |
| POST | corpo JSON | 403 |
| PUT | corpo JSON com `id` | 403 |
| DELETE | `id` na URL | 403 |

POST e PUT exigem o cabeçalho `Content-Type: application/json`.

**Regras de validação**

- Obrigatórios na criação: `title`, `description`, `category`, `address`.
- `category`: `museu`, `parque`, `monumento`, `igreja`, `praça`, `centro-cultural`, `praia`,
  `natureza`, `sitio-arqueologico`, `centro-historico` ou `outro`.
- `latitude` (-90 a 90) e `longitude` (-180 a 180): números, sempre em par. Na edição, `null`
  apaga o valor.
- `imageIds`: lista de IDs do Google Drive. `published`: verdadeiro ou falso.
- Campos desconhecidos são descartados. O `id` é definido pelo servidor.

### Exemplos

Consulta:

```bash
curl "http://127.0.0.1:3000/api/points?q=karnak"
```

```json
[
  {
    "id": "4",
    "title": "Palácio de Karnak",
    "subtitle": "Sede do Governo do Piauí",
    "category": "monumento",
    "address": "Rua Coelho Rodrigues, 1450, Centro",
    "neighborhood": "Centro",
    "latitude": -5.09119,
    "longitude": -42.81158,
    "imageIds": [],
    "published": true
  }
]
```

*(alguns campos foram omitidos no exemplo)*

Criação (modo local). Os exemplos usam a sintaxe do Git Bash:

```bash
curl -X POST http://127.0.0.1:3000/api/points \
  -H "Content-Type: application/json" \
  -d '{"title":"Ponto de exemplo","description":"Descrição","category":"parque","address":"Rua A","latitude":-5.09,"longitude":-42.80}'
```

Resposta `201` com o ponto criado (`published` é `false` se não for informado).

Edição e exclusão:

```bash
curl -X PUT http://127.0.0.1:3000/api/points \
  -H "Content-Type: application/json" \
  -d '{"id":"4","title":"Novo título"}'

curl -X DELETE "http://127.0.0.1:3000/api/points?id=ID_DO_PONTO"
```

> PUT e DELETE alteram `data/points.json`.

Erros:

| Status | Exemplo de resposta |
|---|---|
| 400 | `{"error":"O campo \"title\" é obrigatório."}` |
| 400 | `{"error":"Informe latitude e longitude juntas."}` |
| 403 | `{"error":"Operação disponível apenas em modo local."}` |
| 404 | `{"error":"Ponto não encontrado"}` |

## 7. Decisões de design

As alternativas descartadas são justificadas pelo código ou pela Entrega 1.

| Decisão | Motivo | Alternativa descartada |
|---|---|---|
| Dados em arquivo JSON | Simples para o MVP, sem servidor de banco; o arquivo é versionado junto com o código | Firestore: `lib/firebase.ts` o inicializa, mas as telas e a API não o usam |
| Leaflet com imagens do OpenStreetMap | Biblioteca aberta, usada sem chave de API, com agrupamento de marcadores | A Entrega 1 justifica a escolha pelo baixo custo operacional e pelo uso de dados abertos (OpenStreetMap, Leaflet e Nominatim gratuitos). Alternativas pagas (por exemplo, Mapbox ou serviços de geocodificação pagos) não foram avaliadas formalmente. |
| Nominatim para geocodificação | Baseado no OpenStreetMap e usado sem chave de API, só na escrita | A Entrega 1 justifica a escolha pelo baixo custo operacional e pelo uso de dados abertos (OpenStreetMap, Leaflet e Nominatim gratuitos). Alternativas pagas (por exemplo, Mapbox ou serviços de geocodificação pagos) não foram avaliadas formalmente. |
| `MODO_LOCAL` | O MVP não tem login nem banco de dados; assim, a escrita fica restrita à máquina local | Admin protegido só pela tela de login: ela existe, mas o admin e a API não verificam a sessão |
| Filtro no navegador | Lista e marcadores usam o mesmo resultado, sem nova chamada à API | Filtrar pela API: ela aceita `q` e `category`, mas o mapa não os usa |
| Popup em HTML com escape | O Leaflet recebe texto HTML; todo dado é escapado antes | Inserir os dados sem tratamento: era a versão anterior, com risco de XSS |

**Como o `MODO_LOCAL` protege:** apenas o valor exato `true` libera a escrita. Sem a variável,
o padrão é somente leitura. Ela não é um login: quem alcançar um servidor em modo local pode
alterar os dados. Por isso, `npm run dev` aceita conexões só do próprio computador. O
`npm start` não tem essa restrição.

## 8. Segurança

- Conteúdo do popup escapado (`lib/escapeHtml.ts`).
- Validação de entrada na API.
- Exigência de JSON na escrita, o que impede envio por formulários simples de outros sites.
- Segredos em `.env.local`, fora do Git.
- `GEOCODING_USER_AGENT` permite identificar a aplicação ao Nominatim sem dado fixo no código.

## 9. Limitações conhecidas

1. **4 alertas altos no `npm audit`**, ligados ao `@grpc/grpc-js`, trazido pelo Firebase.
2. **Rascunhos sem coordenadas:** 25 dos 26 rascunhos não têm localização. O outro é um ponto
   cuja existência não foi confirmada.
3. **Sem fotos:** nenhum ponto tem imagem cadastrada.
4. **JSON não funciona em hospedagem somente leitura:** o site publicado lê os dados, mas a
   gravação exige disco gravável. Para atualizar o conteúdo, edite localmente, faça commit e
   publique novamente.
5. **Sem CI:** build, lint e testes são executados manualmente.
6. Login Firebase não configurado; o admin não pede senha.
7. A tela de **editar** ainda não tem o campo cidade; só o formulário de novo ponto tem.
8. Telefones, horários, descrições e parte das coordenadas não foram confirmados.
9. Salvar pelo admin muda as quebras de linha do arquivo JSON, gerando um diff grande.
10. `scripts/migrate-to-firestore.js` não funciona e está fora do lint.
11. O site não foi publicado; outros navegadores e celulares reais não foram testados.

## 10. Qualidade

```bash
npm run lint
npm run build
npm test
```

São 123 testes automatizados (Vitest). Veja o [plano de testes](plano-de-testes.md) e o [relatório de testes](relatorio-de-testes.md).

## 11. Recomendações para uma evolução futura

O projeto não terá continuidade: o tema foi proposto pelo professor Mauro para o Estágio.
Os itens abaixo não estão implementados e ficam como recomendações, na ordem de prioridade
sugerida.

**Prioridade 1: consolidar o MVP**

- Confirmar telefones, horários e localizações; completar os rascunhos.
- Incluir fotos com licença de uso e crédito, com visualização ampliada e várias fotos por ponto.
- Configurar CI para executar build, lint e testes.
- Publicar o site e testá-lo em celulares reais e em outros navegadores.

**Prioridade 2: administração**

- Login verificado no servidor e banco de dados (por exemplo, Firestore).
- Campo cidade na tela de editar e definição de coordenadas clicando no mapa.
- Pré-visualização do ponto, envio de imagens e cópia de segurança dos dados.

**Prioridade 3: experiência do visitante**

- Compartilhar o link de um ponto específico e salvar favoritos.
- Mostrar a localização do usuário e a distância até cada ponto.
- Busca que ignore acentos e sugira resultados.
- Informações de acessibilidade dos locais.
- Uso sem internet e instalação como aplicativo (PWA).

**Prioridade 4: alcance**

- Uma página por ponto, com metadados, `sitemap` e dados estruturados.
- Versões em inglês e espanhol.
- Monitoramento de erros e estatísticas de acesso, respeitando a privacidade.

## 12. Rastreabilidade backlog × implementação

Estado verificado no código do branch `backlog-ajustes` em 01/12/2026. Os casos de teste
(CA, CM) estão no [plano de testes](plano-de-testes.md).

### Histórias de usuário

| ID | História | Estado | Evidência | Observação |
|---|---|---|---|---|
| HU01 | Mapa em Teresina | Atendido | `types/index.ts` (`TERESINA_CENTER`), `components/Map.tsx` | Aba "Teresina" e botão Centralizar |
| HU02 | Clusters | Atendido | `components/Map.tsx` (`markerClusterGroup`) | |
| HU03 | Busca por nome, bairro e categoria | Atendido | `lib/filterPoints.ts`, `components/Sidebar.tsx` | Busca também cidade, descrição e endereço |
| HU04 | Clicar no marcador ou na lista abre popup | Atendido | `components/Map.tsx` (`selectionRequest`, `zoomToShowLayer`) | |
| HU05 | "Como chegar" | Atendido | `lib/popupContent.ts` (link `maps/dir`) | |
| HU06 | Login Firebase | **Não atendido** | `app/admin/login/page.tsx`, `lib/firebase.ts` | Adiada por decisão da equipe. Tela existe, sem credenciais e sem proteger o admin. Mitigação: `MODO_LOCAL` |
| HU07 | Cadastrar, editar e excluir | Parcial | `app/admin/points/new/page.tsx`, `app/admin/points/[id]/edit/page.tsx`, `app/admin/points/DeletePointButton.tsx`, `app/api/points/route.ts` | Funciona apenas no modo local; a edição não tem o campo cidade |
| HU08 | Geocodificação automática | Atendido | `lib/geocode.ts`, `app/api/points/route.ts` | Usada ao criar ou editar sem coordenadas |
| HU09 | Imagens do Google Drive | **Não atendido (adiado)** | `lib/driveUtils.ts`, `lib/popupContent.ts` | Should Have. O código exibe imagens a partir do ID do arquivo (sem parser de URLs), mas nenhum ponto tem `imageIds` |
| HU10 | Responsivo | Atendido | `app/mapa/page.tsx`, `components/Sidebar.tsx`, `app/globals.css` | Verificado em simulação (375 e 508 px), não em aparelho real |

### Requisitos funcionais

| ID | Requisito | Estado | Evidência | Observação |
|---|---|---|---|---|
| RF01 | Mapa Leaflet | Atendido | `components/Map.tsx` | Leaflet direto; `react-leaflet` instalado e não usado |
| RF02 | Cluster | Atendido | `components/Map.tsx` | |
| RF03 | Lista lateral sincronizada | Atendido | `app/mapa/page.tsx` (`filteredPoints` comum à lista e ao mapa) | |
| RF04 | Busca e filtro | Atendido | `lib/filterPoints.ts` | |
| RF05 | Popup | Atendido | `lib/popupContent.ts`, `lib/formatAddress.ts`, `lib/escapeHtml.ts` | Com endereço completo e escape contra XSS |
| RF06 | Rota no Google Maps | Atendido | `lib/popupContent.ts` | |
| RF07 | Autenticação do admin | **Não atendido** | `app/admin/layout.tsx`, `lib/localMode.ts` | Adiada por decisão da equipe; mitigada pelo `MODO_LOCAL` (admin 404 e escrita 403 fora da máquina local) |
| RF08 | CRUD | Parcial | `app/api/points/route.ts`, telas do admin | Completo no modo local; desativado fora dele |
| RF09 | Publicação | Atendido | `app/api/points/route.ts` (filtro `published`), campo "Publicado" no admin | Rascunhos só aparecem no modo local |
| RF10 | Geocodificação com fallback | Atendido | `lib/geocode.ts` | Endereço, CEP e bairro |
| RF11 | Imagens do Drive | **Não atendido (adiado)** | `lib/driveUtils.ts` | Suporte no código, sem imagens cadastradas |

### Requisitos não funcionais

| ID | Requisito | Estado | Evidência | Observação |
|---|---|---|---|---|
| RNF01 | Até 1 requisição/s ao Nominatim | Atendido | `lib/nominatimThrottle.ts` | 1100 ms globais por processo do servidor |
| RNF02 | Responsivo | Atendido | ver HU10 | Falta teste em aparelho real |
| RNF03 | Mapa sem SSR | Atendido | `app/mapa/page.tsx` (`dynamic`, `ssr: false`) | |
| RNF04 | Chaves em variáveis de ambiente | Atendido | `lib/firebase.ts`, `lib/geocode.ts`, `.env.example`, `.gitignore` | |
| RNF05 | TypeScript estrito | Atendido | `tsconfig.json` (`"strict": true`) | O script de migração antigo é JavaScript |
| RNF06 | Persistência em JSON | Atendido | `data/points.json`, `app/api/points/route.ts` | Gravação exige disco gravável |

### Backlog revisado

| Item | Situação | Motivo do desvio |
|---|---|---|
| HU06 / RF07 | Adiado para depois da Entrega 1 (era Must Have) | Decisão da equipe: sem login verificado no servidor e sem banco, publicar o admin seria inseguro. A escrita ficou restrita ao `MODO_LOCAL` |
| HU07 / RF08 | Mantido, restrito ao modo local | Consequência do adiamento de HU06/RF07 |
| HU09 / RF11 | Adiado (Should Have) | Nenhuma imagem cadastrada; faltam fotos com licença de uso e crédito |
| Campo cidade na edição | Novo item de backlog | Hoje só o formulário de novo ponto tem o campo |

## 13. Gestão do projeto (Scrum)

Prioridades, fases e módulos seguem o documento oficial da Entrega 1
(`Documentacao_Descubra_Piaui-v3`). A coluna "Situação no código" foi verificada neste
repositório. As informações sobre a equipe e o processo foram dadas pelos integrantes.

### Backlog priorizado (MoSCoW)

| Prioridade | Histórias | Situação no código |
|---|---|---|
| Must Have | HU01, HU02, HU03, HU04, HU05, HU06, HU07 | HU01–HU05 atendidas; HU07 parcial; **HU06 não atendida** |
| Should Have | HU08, HU09, HU10 | HU08 e HU10 atendidas; HU09 adiada |

O documento classifica as histórias; os RF e RNF seguem a prioridade das histórias a que estão
ligados. Um item **Must Have** ficou fora da entrega: o login (HU06/RF07), adiado por decisão da
equipe e mitigado pelo `MODO_LOCAL` (ver o backlog revisado na seção 12).

### Cronograma da Entrega 1

| Fase | Período | Conteúdo planejado | Situação no código |
|---|---|---|---|
| 1. Levantamento e Arquitetura | Semana 1 | Documento de Visão, Backlog, SRS, esquema `TouristPoint` e ambiente Next.js | Esquema em `types/index.ts` e projeto Next.js presentes; Visão, Backlog e SRS estão no documento da entrega, fora do repositório |
| 2. Core Backend e Integrações | Semana 2 | Endpoints `/api/points`, geocodificação com fallback e parser de URLs do Google Drive | Endpoints e geocodificação presentes. Não há parser de URLs: `lib/driveUtils.ts` recebe apenas o ID do arquivo |
| 3. Frontend Público, Mapa e Busca | Semana 3 | Leaflet com MarkerCluster, Sidebar interativa, popups e responsividade | Presentes (`components/Map.tsx`, `components/Sidebar.tsx`, `lib/popupContent.ts`) |
| 4. Painel Admin e Carga de Dados | Semana 4 | Autenticação Firebase, tela `/admin`, cadastro de pontos e testes integrados | Admin, cadastro (121 pontos) e testes presentes; autenticação não ativa |
| 5. Homologação e Evolução | Semana 5+ | Correção de bugs, documentação final e funcionalidades avançadas | Correções, testes e documentação de 01/12/2026; funcionalidades avançadas na seção 11 |

As datas de início de cada semana não constam do repositório.

### Módulos da WBS

| Módulo | Conteúdo no repositório |
|---|---|
| A. Infraestrutura | `package.json`, configurações (`next.config.ts`, `tsconfig.json`, `eslint.config.mjs`), `.env.example`, `.gitignore` |
| B. Backend e Serviços | `app/api/points/route.ts`, `lib/geocode.ts`, `lib/nominatimThrottle.ts`, `lib/validatePoint.ts`, `lib/localMode.ts`, `lib/pointsServer.ts`, `lib/driveUtils.ts` |
| C. Interface Pública e Mapa | `app/page.tsx`, `app/mapa/`, `components/`, `lib/filterPoints.ts`, `lib/popupContent.ts`, `lib/formatAddress.ts`, `lib/escapeHtml.ts` |
| D. Painel Admin | `app/admin/`, `lib/firebase.ts` |
| E. Testes | `tests/`, `vitest.config.mts`, `docs/plano-de-testes.md`, `docs/relatorio-de-testes.md` |

### Equipe e organização

Integrantes:

- João Lucas Martins Silva Carvalho
- João Gabriel Silva Rabelo
- Vitor Daniel Alves Mousinho
- João Tiago Lima Carvalho

Não houve papéis formais (Product Owner, Scrum Master): todos colaboraram de forma horizontal.
João Lucas Martins Silva Carvalho conduziu a maior parte do desenvolvimento; João Gabriel Silva
Rabelo, Vitor Daniel Alves Mousinho e João Tiago Lima Carvalho revisaram e ajustaram o trabalho.

A equipe fez reuniões de alinhamento e revisão, presenciais e online (Discord), durante o período do projeto; datas e quantidade não foram registradas.

### Processo: Scrum adaptado

| Prática | Usada? | Como |
|---|---|---|
| Backlog priorizado | Sim | Histórias classificadas por MoSCoW (ver acima) |
| Histórias de usuário | Sim | HU01 a HU10, ligadas a RF e RNF |
| Cronograma em fases | Sim | 5 fases da Entrega 1 |
| Reuniões de alinhamento e revisão | Sim | Presenciais e online (Discord) |
| Entregas incrementais | Sim | Agrupadas por data a partir do `git log` (tabela abaixo) |
| Sprints de duração fixa | Não formalmente | — |
| Papéis definidos (Product Owner, Scrum Master) | Não formalmente | Colaboração horizontal |
| Cerimônias (planning, daily, review, retrospectiva) | Não formalmente | Substituídas pelas reuniões de alinhamento e revisão |

### Entregas por fase

| Fase | Data | Registro no Git |
|---|---|---|
| Fases 1 a 4 (código-base da Entrega 1) | Datas não registradas | Não há commits separados por fase: o código-base chegou ao repositório em um único envio |
| Criação do repositório e envio do código-base | 27/09/2026 | "Initial commit" e "Add files via upload" |
| README na raiz | 27/10/2026 | "Revise README for 'Descubra Piauí' project" |
| Fase final: estabilização, testes e documentação | 01/12/2026 | Ver `git log` |

O desenvolvimento das fases 1 a 4 é anterior ao envio de 27/09/2026 e não está registrado
commit a commit no histórico.

### Lições aprendidas e limitações do processo

- **O que funcionou:** o backlog priorizado e as histórias de usuário deram um critério claro
  para decidir o que entrava no MVP. A rastreabilidade (seção 12) mostra o que foi entregue e o
  que ficou para depois.
- **Login adiado:** um item Must Have (HU06/RF07) ficou para depois. A equipe preferiu não
  publicar um admin sem autenticação verificada no servidor e adotou o `MODO_LOCAL` como
  proteção. Com papéis definidos, essa renegociação de escopo teria um responsável explícito
  e seria registrada no backlog no momento da decisão.
- **Desenvolvimento concentrado:** a condução por um integrante deu agilidade e consistência ao
  código. As revisões e ajustes dos demais ampliaram o conhecimento compartilhado; distribuir
  também a implementação reduziria a dependência de uma só pessoa.
- **Processo sem sprints e cerimônias formais:** o acompanhamento foi feito pelas fases e pelas
  reuniões presenciais e online, e estas lições foram reunidas ao fim da Entrega 1.

**Recomendação para uma evolução futura:** definir papéis (Product Owner, Scrum Master e
desenvolvedores) e trabalhar em sprints de duração fixa, com planning, review e retrospectiva.
