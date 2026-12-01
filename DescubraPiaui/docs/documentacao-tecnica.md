# Documentação técnica — Descubra Piauí

Referente ao código do `main` em 01/12/2026.

## 1. Visão geral

Aplicação web que mostra pontos turísticos do Piauí em um mapa. O MVP tem duas partes:

- **Pública, somente leitura:** página inicial (`/`) e mapa (`/mapa`) com abas, lista, busca,
  filtro por categoria e popup.
- **Administrativa, apenas local:** `/admin`, para listar, criar e editar pontos. Só existe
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
    │   └── api/points/route.ts API (GET, POST, PUT, DELETE)
    ├── components/
    │   ├── Map.tsx             mapa, marcadores e agrupamento
    │   └── Sidebar.tsx         abas, busca, categorias e lista
    ├── lib/
    │   ├── filterPoints.ts     busca e filtro por categoria
    │   ├── popupContent.ts     HTML do popup
    │   ├── escapeHtml.ts       escape contra XSS
    │   ├── validatePoint.ts    validação da API
    │   ├── localMode.ts        leitura de MODO_LOCAL
    │   ├── geocode.ts          endereço para coordenadas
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
3. Sem latitude e longitude, consulta o Nominatim (na ordem: endereço, CEP, bairro). Na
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
| `/admin/points` | Lista | 404 |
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

Os motivos devem ser confirmados pela equipe. Na coluna de alternativas, só aparece sem marca
o que o código permite justificar; o restante está como **[CONFIRMAR]**.

| Decisão | Motivo | Alternativa descartada |
|---|---|---|
| Dados em arquivo JSON | Simples para o MVP, sem servidor de banco; o arquivo é versionado junto com o código | Firestore: `lib/firebase.ts` o inicializa, mas as telas e a API não o usam |
| Leaflet com imagens do OpenStreetMap | Biblioteca aberta, usada sem chave de API, com agrupamento de marcadores | Outro provedor de mapas, como o Mapbox **[CONFIRMAR]** |
| Nominatim para geocodificação | Baseado no OpenStreetMap e usado sem chave de API, só na escrita | Serviço pago, como Google Maps ou Mapbox Geocoding **[CONFIRMAR]** |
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
4. **Sem botão de excluir:** a exclusão só existe na API.
5. **JSON não funciona em hospedagem somente leitura:** o site publicado lê os dados, mas a
   gravação exige disco gravável. Para atualizar o conteúdo, edite localmente, faça commit e
   publique novamente.
6. **Sem CI:** build, lint e testes são executados manualmente.
7. Login Firebase não configurado; o admin não pede senha.
8. O formulário de novo ponto não tem campo de cidade, então o ponto entra como de Teresina.
9. Telefones, horários, descrições e parte das coordenadas não foram confirmados.
10. Salvar pelo admin muda as quebras de linha do arquivo JSON, gerando um diff grande.
11. `scripts/migrate-to-firestore.js` não funciona e está fora do lint.
12. O site publicado, outros navegadores e celulares reais ainda não foram testados.

## 10. Qualidade

```bash
npm run lint
npm run build
npm test
```

Veja o [plano de testes](plano-de-testes.md) e o [relatório de testes](relatorio-de-testes.md).

## 11. Próximos passos

Nenhum destes itens está implementado. A ordem indica a prioridade sugerida.

**Prioridade 1: consolidar o MVP**

- Confirmar telefones, horários e localizações; completar os rascunhos.
- Incluir fotos com licença de uso e crédito, com visualização ampliada e várias fotos por ponto.
- Configurar CI para executar build, lint e testes.
- Testar o site publicado em celulares reais e em outros navegadores.

**Prioridade 2: administração**

- Login verificado no servidor e banco de dados (por exemplo, Firestore).
- Excluir pontos, escolher a cidade e definir coordenadas clicando no mapa.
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
