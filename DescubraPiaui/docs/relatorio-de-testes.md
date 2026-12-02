# Relatório de testes — Descubra Piauí (MVP)

| Item | Valor |
|---|---|
| Data das execuções | 01/12/2026 |
| Plano | [plano-de-testes.md](plano-de-testes.md) |
| Versão testada | `main` em 01/12/2026 (código após o intervalo global do Nominatim; os hashes mudaram na limpeza do histórico, use git log para localizá-lo) |
| Ambiente | Windows 11, Node.js 24.16.0, Chrome, Next.js 16.4.6, Vitest 4.1.12 |

## Quem executou

| Casos | Executor | Forma |
|---|---|---|
| CA-01 a CA-11 | Claude Code (assistente de IA) | `npm test` |
| CM-01 a CM-10 | Claude Code (assistente de IA), a pedido da equipe | Script no Chrome, em quadros com o tamanho indicado, com conferência visual em parte dos casos |
| CM-11 a CM-14 | João Lucas Martins Silva Carvalho (01/12/2026) | Manual, no navegador, com o servidor local e `MODO_LOCAL=true` |

CM-01 a CM-10 foram executados **antes** dos ajustes do backlog (exclusão, cidade, endereço no
popup e intervalo do Nominatim). O popup mudou desde então e é coberto
por CM-11. O celular foi **simulado**, não testado em aparelho real.

## 1. Resumo

| Tipo | Total | Passou | Falhou |
|---|---|---|---|
| Casos automatizados (CA) | 11 (123 testes) | 11 (123 testes) | 0 |
| Casos manuais CM-01 a CM-10 | 10 | 10 | 0 |
| Casos manuais CM-11 a CM-14 | 4 | 4 | 0 |
| `npm run build` | 1 | 1 | 0 |
| `npm run lint` | 1 | 1 | 0 |

## 2. Casos automatizados

| ID | Requisitos | Arquivo | Testes | Resultado |
|---|---|---|---|---|
| CA-01 | HU03, RF03, RF04 | `filterPoints.test.ts` | 13 | Passou |
| CA-02 | HU07, RF08 | `validatePoint.test.ts` | 26 | Passou |
| CA-03 | HU07, HU08, RF08, RF09, RF10, RNF06 | `api.test.ts` (modo ligado e leitura pública) | 21 | Passou |
| CA-04 | RC02, RF07 (mitigação), RF09 | `api.test.ts` (modo desligado) | 12 | Passou |
| CA-05 | RC02, RF07 (mitigação) | `admin.test.ts` | 2 | Passou |
| CA-06 | HU04, RF05, RC03, RF11 | `popup.test.ts` (escape e XSS) | 16 | Passou |
| CA-07 | HU08, RF10, RNF04 | `geocode.test.ts` (geocodificação) | 12 | Passou |
| CA-08 | HU07, RF08 | `adminForms.test.ts` (botão Excluir) | 5 | Passou |
| CA-09 | RF05, RC03 | `popup.test.ts` (endereço completo) | 5 | Passou |
| CA-10 | RNF01 | `geocode.test.ts` (intervalo do Nominatim) | 9 | Passou |
| CA-11 | HU07, RF08 | `adminForms.test.ts` (campo cidade) | 2 | Passou |

**Verificação do teste de XSS:** com o escape desligado de propósito, 9 dos 14 testes que o
arquivo `popup.test.ts` tinha naquele momento falharam. O código foi restaurado em seguida.

### Saída do `npm test`

```text
> descubra-piaui@0.1.0 test
> vitest run


 RUN  v4.1.12 ./DescubraPiaui


 Test Files  7 passed (7)
      Tests  123 passed (123)
   Start at  15:08:39
   Duration  2.63s (transform 648ms, setup 253ms, import 1.04s, tests 581ms, environment 3.45s)
```

[PRINT] Terminal com o resultado do `npm test`.

## 3. Casos manuais

| ID | Requisitos | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|
| CM-01 | RC01 | Texto "pontos turísticos selecionados"; sem as três promessas; contador "90+"; "Explorar o Mapa" abriu `/mapa`; sem rolagem horizontal | Passou | [PRINT] |
| CM-02 | HU01, HU02, RF01, RF02, RNF03 | Imagens do mapa carregadas; 29 cartões, 29 pontos nos marcadores e grupos, contador 29 | Passou | [PRINT] |
| CM-03 | RF03 | Teresina 29, Explore o Piauí 66, retorno 29; endereço recebeu e perdeu `?regiao=piaui`; acesso direto mostrou 66 | Passou | [PRINT] |
| CM-04 | HU03, RF03, RF04 | "museu": 4 na lista e no mapa; "zzzz": 0 e aviso; limpar: 29 | Passou | [PRINT] |
| CM-05 | HU03, RF04 | "Museu": 3 na lista e no mapa; segundo clique: 29 | Passou | [PRINT] |
| CM-06 | HU04, HU05, RF05, RF06 | Abriu pelo card, fechou, reabriu no mesmo card e abriu pelo marcador; dois links para o Google Maps (destino não visitado) | Passou | [PRINT] |
| CM-07 | RF03, RNF02 | Altura da lista: 299 px (900), 256 px (667) e 256 px (500); botão lista/grade alternou | Passou | [PRINT] |
| CM-08 | HU07, RF08, RF09 | `/admin` abriu o dashboard (121 pontos); envio vazio bloqueado; só latitude: "Informe latitude e longitude juntas."; criação (122 linhas) e edição concluídas; dados restaurados depois | Passou | [PRINT] |
| CM-09 | RC02 | Telas do admin: 404; POST, PUT, DELETE e `?all=true`: 403; `/api/points` e `/mapa`: 200 | Passou | [PRINT] |
| CM-10 | HU10, RNF02 | Sem rolagem horizontal; lista 169 px e mapa 280 px; aba Piauí 66; filtro 3; busca 4; popup dentro do mapa; "Como chegar" visível após rolar | Passou | [PRINT] |
| CM-11 | RF05 | Popup do Parque da Cidadania exibiu "Endereço: Av. Frei Serafim, Cabral, Teresina - PI". Executor: João Lucas Martins Silva Carvalho, 01/12/2026; navegador, servidor local, `MODO_LOCAL=true` | Passou | [PRINT] |
| CM-12 | HU10, RNF02 | Em 508 px (modo celular das ferramentas do navegador): lista acima, mapa abaixo e popup sem cortar. Executor: João Lucas Martins Silva Carvalho, 01/12/2026; navegador, servidor local, `MODO_LOCAL=true` | Passou | [PRINT] |
| CM-13 | HU07, RF08, RF03 | Cadastro de ponto com o campo cidade, a partir de `/admin/dashboard`. Executor: João Lucas Martins Silva Carvalho, 01/12/2026; navegador, servidor local, `MODO_LOCAL=true` | Passou | [PRINT] |
| CM-14 | HU07, RF08 | Exclusão de ponto com o botão Excluir na lista do admin. Executor: João Lucas Martins Silva Carvalho, 01/12/2026; navegador, servidor local, `MODO_LOCAL=true` | Passou | [PRINT] |

Depois de CM-13 e CM-14, os dados foram restaurados com `git checkout -- data/points.json`.

## 4. Requisitos sem teste

- **HU06 / RF07 (login):** não atendido; só a mitigação pelo `MODO_LOCAL` foi testada.
- **HU09 / RF11 (imagens):** adiado; só a montagem da URL do Drive foi testada.

## 5. Execução em ambiente limpo (02/12/2026)

Execução por script, feita pelo assistente de IA, em uma cópia nova do projeto. **Não
substitui os casos manuais** (CM-01 a CM-14).

| Item | Resultado |
|---|---|
| Ambiente | Linux, Node.js 22.23.5 |
| `npm ci` | Dependências instaladas |
| `npm run lint` | Sem erros |
| `npm run build` | Passou, com as 10 rotas |
| `npm test` | 123 de 123 testes passaram |
| `npm audit` | 4 alertas altos, ligados ao Firebase |

**Site em produção, sem `MODO_LOCAL`:**

| Requisição | Resposta |
|---|---|
| `/`, `/mapa` e `/api/points` | 200 |
| `/api/points?all=true`, POST, PUT e DELETE | 403 |
| `/admin/*` | 404 |

**Com `MODO_LOCAL=true`:**

| Requisição | Resposta |
|---|---|
| `/`, `/mapa` e `/admin/dashboard` | 200 |
| `/api/points` | 95 pontos publicados |

## 6. Observações e riscos

1. No celular, a lista mostra cerca de um cartão e meio por vez.
2. O admin não pede senha; a única proteção é o modo local.
3. A tela de editar não tem o campo cidade.
4. Salvar ou excluir pelo admin reescreve `data/points.json` com outro tipo de quebra de linha.
5. O login com Firebase não funciona sem credenciais.
6. Há pontos em rascunho sem coordenadas, e telefones, horários e descrições não confirmados.
7. O `npm audit` aponta 4 alertas altos ligados à dependência do Firebase.
8. O intervalo do Nominatim vale para um processo do servidor, o que atende ao uso local.
9. Não foram testados: celular real, outros navegadores, site publicado, desempenho e
   acessibilidade.
10. Os testes ainda não rodam automaticamente em um serviço de integração contínua.

## 7. Conclusões

Os 11 casos automatizados (123 testes) e os 14 casos manuais (CM-01 a CM-14) passaram no
ambiente local.

Dentro do escopo testado, os requisitos atendidos estão cobertos. HU06/RF07 e HU09/RF11 ficam
fora por decisão de escopo (ver o backlog revisado na
[documentação técnica](documentacao-tecnica.md)).

O site não foi publicado e o projeto não terá continuidade. Como recomendação para uma evolução
futura: publicar **sem** a variável `MODO_LOCAL` e repetir no site publicado os casos CM-01 a
CM-07 e CM-09 a CM-12, estes em um celular real.
