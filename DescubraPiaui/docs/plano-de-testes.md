# Plano de testes — Descubra Piauí (MVP)

Entrega prevista: 04/12/2026.

## 1. Objetivo

Verificar se o MVP funciona como mapa turístico público **somente leitura**, com painel
administrativo disponível **apenas em modo local**, e registrar as evidências.

## 2. Escopo

**Dentro do escopo**

- Página inicial, mapa, abas, lista, busca, filtro por categoria e popup.
- API de pontos: leitura, escrita, validação e bloqueio fora do modo local.
- Painel administrativo local: listar, criar e editar.
- Escape do conteúdo do popup (XSS).
- Geocodificação, com respostas simuladas.
- Layout em celular (375 px) e em computador com pouca altura.

**Fora do escopo**

- Login com Firebase (sem credenciais configuradas).
- Exclusão de pontos pela tela (não há botão; a API é testada).
- Carga, desempenho, acessibilidade e compatibilidade entre navegadores.
- Aparelho celular real e site publicado.
- Exatidão do conteúdo turístico (telefones, horários, coordenadas).

## 3. Abordagem e ambiente

| Tipo | Ferramenta | Como executar |
|---|---|---|
| Automatizado | Vitest 4 (jsdom nos testes do popup) | `npm test` |
| Manual | Chrome, com o build de produção | `npm run build` e `npm start` |

- Os testes automatizados não usam a rede: o `fetch` é bloqueado e a geocodificação é simulada.
- A API é testada sobre uma cópia temporária dos dados. Cada arquivo de teste confere que
  `data/points.json` não mudou.
- Nos testes manuais do admin os dados **são** alterados. Depois, restaure com
  `git checkout -- data/points.json` (isso descarta qualquer alteração não salva no arquivo).
- Modo local: variável `MODO_LOCAL=true` (arquivo `.env.local`).

**Critério de aprovação:** todos os testes automatizados e casos manuais passam, e
`npm run build` e `npm run lint` terminam sem erro.

## 4. Requisitos

| Requisito | Descrição |
|---|---|
| RF-01 | A home apresenta o projeto, sem prometer o que não existe, e leva ao mapa |
| RF-02 | O mapa exibe um marcador para cada ponto publicado do recorte |
| RF-03 | As abas alternam entre Teresina e o restante do estado |
| RF-04 | A busca filtra lista e marcadores |
| RF-05 | O filtro por categoria filtra lista e marcadores |
| RF-06 | O popup abre pelo card e pelo marcador, com links para o Google Maps |
| RF-07 | A lista lateral é utilizável, inclusive em telas baixas |
| RF-08 | Em modo local, o admin permite listar, criar e editar pontos |
| RF-09 | Fora do modo local, o admin não existe e a escrita e os rascunhos são recusados (403) |
| RF-10 | A API valida campos obrigatórios e latitude/longitude numéricas |
| RF-11 | O conteúdo dos pontos não é interpretado como HTML no popup |
| RF-12 | A geocodificação tenta endereço, CEP e bairro, e trata falhas |
| RNF-01 | O layout funciona em largura de 375 px |

## 5. Casos de teste automatizados

| ID | Requisito | Passos | Resultado esperado |
|---|---|---|---|
| CA-01 | RF-03, RF-04, RF-05 | `tests/filterPoints.test.ts`: buscar por título, descrição, bairro, cidade e endereço; filtrar por categoria; separar por aba | Só os pontos correspondentes são devolvidos e a lista original não muda |
| CA-02 | RF-10 | `tests/validatePoint.test.ts`: omitir campos obrigatórios, enviar tipos errados e coordenadas fora do intervalo | Dados inválidos são recusados; campos desconhecidos são descartados |
| CA-03 | RF-08, RF-10 | `tests/api.test.ts` com `MODO_LOCAL=true`: GET, POST, PUT e DELETE | Escrita funciona; entradas inválidas retornam 400 sem gravar; id inexistente retorna 404 |
| CA-04 | RF-09 | `tests/api.test.ts` com a variável `false`, ausente ou `1`: POST, PUT, DELETE e `?all=true` | Todos retornam 403, sem alterar dados nem expor rascunhos |
| CA-05 | RF-08, RF-09 | `tests/admin.test.ts`: acessar `/admin` nos dois modos | Modo local: vai ao dashboard. Fora dele: 404 |
| CA-06 | RF-11, RF-06 | `tests/popup.test.ts`: inserir HTML e aspas nos campos do ponto | Nenhum elemento ou evento é criado; o texto aparece literalmente |
| CA-07 | RF-12 | `tests/geocode.test.ts`: simular sucesso, falhas, resultado de outro estado e lote | Ordem de tentativas correta, retorno `null` quando tudo falha, nenhuma chamada real |

## 6. Casos de teste manuais

| ID | Requisito | Passos | Resultado esperado |
|---|---|---|---|
| CM-01 | RF-01 | **Home:** abrir `/`, ler os textos e clicar em "Explorar o Mapa" | Textos sem promessa de fotos, de "todos os pontos" ou de "localização precisa"; abre o mapa |
| CM-02 | RF-02 | **Mapa:** abrir `/mapa` | Mapa carregado; quantidade de pontos no mapa igual à da lista |
| CM-03 | RF-03 | **Abas:** clicar em "Explore o Piauí" e em "Teresina"; abrir `/mapa?regiao=piaui` | Lista, mapa e endereço acompanham a aba |
| CM-04 | RF-04 | **Busca:** digitar "museu", depois "zzzz", depois limpar | Lista e mapa filtram; aviso de nenhum resultado; tudo volta ao limpar |
| CM-05 | RF-05 | **Filtro:** clicar na categoria "Museu" e clicar de novo | Lista e mapa filtram e depois voltam |
| CM-06 | RF-06 | **Popup:** clicar num card, fechar, clicar no mesmo card; fechar e clicar num marcador | O popup abre em todos os cliques, com "Como chegar" e busca no Google Maps |
| CM-07 | RF-07 | **Lista:** abrir o mapa com alturas de 900, 667 e 500 px; alternar lista/grade | A lista tem pelo menos 250 px; se faltar altura, a barra lateral rola |
| CM-08 | RF-08 | **Admin local:** abrir `/admin`; criar ponto sem dados, só com latitude e completo; editar | Vai ao dashboard; erros bloqueiam o envio; ponto é criado e editado |
| CM-09 | RF-09 | **Admin desligado:** com `MODO_LOCAL=false`, abrir as telas do admin e chamar a API de escrita | Telas retornam 404; escrita e `?all=true` retornam 403; mapa continua funcionando |
| CM-10 | RNF-01 | **Celular 375 px:** na home e no mapa, usar abas, filtro, busca, lista e popup | Sem rolagem horizontal; lista visível; popup cabe no mapa e "Como chegar" é alcançável |

### Como simular o celular

No Chrome, abra as ferramentas de desenvolvedor (F12), ative a barra de dispositivos
(Ctrl+Shift+M) e defina 375 × 667.
