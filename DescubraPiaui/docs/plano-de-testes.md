# Plano de testes — Descubra Piauí (MVP)

Entrega prevista: 04/12/2026. Requisitos conforme o backlog da Entrega 1.

## 1. Objetivo

Verificar se o MVP atende ao backlog da Entrega 1 como mapa turístico público **somente
leitura**, com painel administrativo disponível **apenas em modo local**, e registrar as
evidências.

## 2. Escopo

**Dentro do escopo**

- Página inicial, mapa, abas, lista, busca, filtro por categoria e popup com endereço.
- API de pontos: leitura, escrita, validação e bloqueio fora do modo local.
- Painel administrativo local: listar, criar (com cidade), editar e excluir.
- Escape do conteúdo do popup (XSS).
- Geocodificação simulada, incluindo o intervalo mínimo entre chamadas ao Nominatim.
- Layout em celular (375 e 508 px) e em computador com pouca altura.

**Fora do escopo**

- Login com Firebase (HU06/RF07, adiado; sem credenciais configuradas).
- Exibição de imagens com conteúdo real (HU09/RF11, adiado; nenhum ponto tem imagem).
- Carga, desempenho, acessibilidade e compatibilidade entre navegadores.
- Aparelho celular real e site publicado.
- Exatidão do conteúdo turístico (telefones, horários, coordenadas).

## 3. Abordagem e ambiente

| Tipo | Ferramenta | Como executar |
|---|---|---|
| Automatizado | Vitest 4 (jsdom nos testes de interface e do popup) | `npm test` |
| Manual | Chrome, com o build de produção | `npm run build` e `npm start` |

- Os testes automatizados não usam a rede: o `fetch` é bloqueado ou simulado, e o relógio é
  simulado nos testes de intervalo.
- A API é testada sobre uma cópia temporária dos dados. Cada arquivo de teste confere que
  `data/points.json` não mudou.
- Nos testes manuais do admin os dados **são** alterados. Depois, restaure com
  `git checkout -- data/points.json` (isso descarta qualquer alteração não salva no arquivo).
- Modo local: variável `MODO_LOCAL=true` (arquivo `.env.local`).

**Critério de aprovação:** os 123 testes automatizados e os casos manuais passam, e
`npm run build` e `npm run lint` terminam sem erro.

## 4. Requisitos

Do backlog: HU01 a HU10, RF01 a RF11 e RNF01 a RNF06 (descrição e estado em
[documentação técnica, seção 12](documentacao-tecnica.md)).

Requisitos complementares, surgidos na estabilização:

| ID | Descrição |
|---|---|
| RC01 | A home não promete o que não existe (fotos, "todos os pontos", "localização precisa") |
| RC02 | Fora do modo local, o admin não existe e a escrita e os rascunhos são recusados (mitigação de RF07) |
| RC03 | O conteúdo dos pontos não é interpretado como HTML no popup (XSS) |

## 5. Casos de teste automatizados (123 testes)

| ID | Requisitos | Arquivo e passos | Testes | Resultado esperado |
|---|---|---|---|---|
| CA-01 | HU03, RF03, RF04 | `filterPoints.test.ts`: buscar por título, descrição, bairro, cidade e endereço; filtrar por categoria; separar por aba | 13 | Só os pontos correspondentes; lista original intacta |
| CA-02 | HU07, RF08 | `validatePoint.test.ts`: omitir obrigatórios, tipos errados, coordenadas fora do intervalo ou não numéricas | 26 | Dados inválidos recusados; campos desconhecidos descartados |
| CA-03 | HU07, HU08, RF08, RF09, RF10, RNF06 | `api.test.ts` com `MODO_LOCAL=true` e leitura pública: GET, POST (inclusive com cidade), PUT e DELETE | 21 | Só publicados na leitura pública; escrita funciona; 400 para inválidos sem gravar; 404 para id inexistente |
| CA-04 | RC02, RF07 (mitigação), RF09 | `api.test.ts` com a variável `false`, ausente ou `1` | 12 | POST, PUT, DELETE e `?all=true` retornam 403 sem alterar dados nem expor rascunhos |
| CA-05 | RC02, RF07 (mitigação) | `admin.test.ts`: acessar `/admin` nos dois modos | 2 | Modo local: dashboard. Fora dele: 404 |
| CA-06 | HU04, RF05, RC03, RF11 | `popup.test.ts`: escape e HTML/aspas em todos os campos; link da imagem do Drive | 16 | Nenhum elemento ou evento criado; links seguros para o Google Maps e o Drive |
| CA-07 | HU08, RF10, RNF04 | `geocode.test.ts`: sucesso, falhas, resultado de outro estado, lote, User-Agent por variável | 12 | Ordem endereço → CEP → bairro; `null` quando tudo falha; nenhuma chamada real |
| CA-08 | HU07, RF08 | `adminForms.test.ts`: botão Excluir — cancelar, confirmar, erro 403, erro de rede | 5 | Pede confirmação; só chama `DELETE` se confirmado; atualiza a lista; mostra o erro |
| CA-09 | RF05, RC03 | `popup.test.ts`: endereço completo | 5 | Logradouro, bairro, cidade, PI e CEP, sem repetição e escapado |
| CA-10 | RNF01 | `geocode.test.ts`: intervalo global com relógio simulado | 9 | Nenhuma requisição antes de 1100 ms da anterior, inclusive em chamadas simultâneas e entre cargas do módulo |
| CA-11 | HU07, RF08 | `adminForms.test.ts`: campo cidade do novo ponto | 2 | Envia a cidade sem espaços; em branco, não envia (Teresina) |

## 6. Casos de teste manuais

| ID | Requisitos | Passos | Resultado esperado |
|---|---|---|---|
| CM-01 | RC01 | **Home:** abrir `/`, ler os textos e clicar em "Explorar o Mapa" | Sem as promessas indevidas; abre o mapa |
| CM-02 | HU01, HU02, RF01, RF02, RNF03 | **Mapa:** abrir `/mapa` | Mapa carregado em Teresina; contagem do mapa igual à da lista; marcadores agrupados |
| CM-03 | RF03 | **Abas:** "Explore o Piauí" e "Teresina"; abrir `/mapa?regiao=piaui` | Lista, mapa e endereço acompanham a aba |
| CM-04 | HU03, RF03, RF04 | **Busca:** "museu", depois "zzzz", depois limpar | Lista e mapa filtram; aviso de nenhum resultado; tudo volta |
| CM-05 | HU03, RF04 | **Filtro:** categoria "Museu", clicar de novo | Lista e mapa filtram e depois voltam |
| CM-06 | HU04, HU05, RF05, RF06 | **Popup:** card, fechar, mesmo card; marcador | O popup abre em todos os casos, com "Como chegar" e busca no Google Maps |
| CM-07 | RF03, RNF02 | **Lista:** alturas de 900, 667 e 500 px; alternar lista/grade | Lista com pelo menos 250 px; barra lateral rola se faltar altura |
| CM-08 | HU07, RF08, RF09 | **Admin local:** `/admin`; criar sem dados, só com latitude e completo; editar | Dashboard; erros bloqueiam o envio; ponto criado e editado |
| CM-09 | RC02 | **Admin desligado:** `MODO_LOCAL=false`, telas do admin e API de escrita | Telas 404; escrita e `?all=true` 403; mapa funciona |
| CM-10 | HU10, RNF02 | **Celular 375 px:** home e mapa, abas, filtro, busca, lista e popup | Sem rolagem horizontal; lista visível; popup cabe no mapa |
| CM-11 | RF05 | **Popup com endereço:** abrir o popup de pontos de Teresina e do interior | Linha "Endereço" com logradouro, bairro, cidade e PI, sem repetições |
| CM-12 | HU10, RNF02 | **Layout em 508 px:** home e mapa | Layout de celular sem cortes nem rolagem horizontal |
| CM-13 | HU07, RF08, RF03 | **Cadastro com cidade:** novo ponto com cidade do interior e publicado | O ponto aparece na aba "Explore o Piauí" com a cidade |
| CM-14 | HU07, RF08 | **Exclusão no admin local:** Excluir, cancelar; Excluir, confirmar | Cancelar não altera nada; confirmar remove o ponto da lista |

### Como simular o celular

No Chrome, abra as ferramentas de desenvolvedor (F12), ative a barra de dispositivos
(Ctrl+Shift+M) e defina a largura (375 ou 508 px).

## 7. Matriz requisito → casos

| Requisito | Casos | Cobertura |
|---|---|---|
| HU01 | CM-02 | Manual |
| HU02 | CM-02 | Manual |
| HU03 | CA-01, CM-04, CM-05 | Automatizada e manual |
| HU04 | CA-06, CM-06 | Automatizada e manual |
| HU05 | CM-06 | Manual (o link é verificado em CA-06) |
| HU06 | — | **Não testado** (não atendido) |
| HU07 | CA-02, CA-03, CA-08, CA-11, CM-08, CM-13, CM-14 | Automatizada e manual |
| HU08 | CA-03, CA-07 | Automatizada |
| HU09 | — | **Não testado** com conteúdo (adiado) |
| HU10 | CM-10, CM-12 | Manual, em simulação |
| RF01 | CM-02 | Manual |
| RF02 | CM-02 | Manual |
| RF03 | CA-01, CM-03, CM-04, CM-07, CM-13 | Automatizada e manual |
| RF04 | CA-01, CM-04, CM-05 | Automatizada e manual |
| RF05 | CA-06, CA-09, CM-06, CM-11 | Automatizada e manual |
| RF06 | CA-06, CM-06 | Automatizada e manual |
| RF07 | CA-04, CA-05, CM-09 | Só a mitigação (`MODO_LOCAL`); o login não é testado |
| RF08 | CA-02, CA-03, CA-08, CA-11, CM-08, CM-13, CM-14 | Automatizada e manual |
| RF09 | CA-03, CA-04, CM-08 | Automatizada e manual |
| RF10 | CA-03, CA-07 | Automatizada |
| RF11 | CA-06 (URL do Drive) | Parcial: sem imagens reais |
| RNF01 | CA-10 | Automatizada |
| RNF02 | CM-07, CM-10, CM-12 | Manual, em simulação |
| RNF03 | CM-02 | Manual (o mapa só carrega no navegador) |
| RNF04 | CA-07 | Parcial; o restante por inspeção de `.env.example` e `.gitignore` |
| RNF05 | `npm run build` | Checagem de tipos no build |
| RNF06 | CA-03 | Automatizada |
| RC01 | CM-01 | Manual |
| RC02 | CA-04, CA-05, CM-09 | Automatizada e manual |
| RC03 | CA-06, CA-09 | Automatizada |
