# Relatório de testes — Descubra Piauí (MVP)

| Item | Valor |
|---|---|
| Data da execução | 01/12/2026 |
| Plano | [plano-de-testes.md](plano-de-testes.md) |
| Versão testada | branch `testes-mvp`, commit base `253e5a2` mais o código do commit que inclui este relatório |
| Ambiente | Windows 11, Node.js 24.16.0, Chrome, Next.js 16.4.6, Vitest 4.1.12 |
| Executor | Claude Code (assistente de IA), a pedido da equipe |

**Como os casos manuais foram executados:** no Chrome, sobre o build de produção, em duas
instâncias locais (modo local ligado e desligado). As ações e medições foram feitas por script
dentro de quadros (iframes) com o tamanho indicado, com conferência visual em parte dos casos.
O celular foi **simulado**, não testado em aparelho real. A equipe deve repetir os casos e
anexar as capturas onde houver **[PRINT]**.

## 1. Resumo

| Tipo | Total | Passou | Falhou |
|---|---|---|---|
| Casos automatizados (CA) | 7 (99 testes) | 7 (99 testes) | 0 |
| Casos manuais (CM) | 10 | 10 | 0 |
| `npm run build` | 1 | 1 | 0 |
| `npm run lint` | 1 | 1 | 0 |

## 2. Casos automatizados

| ID | Arquivo | Testes | Resultado |
|---|---|---|---|
| CA-01 | `filterPoints.test.ts` | 13 | Passou |
| CA-02 | `validatePoint.test.ts` | 26 | Passou |
| CA-03 | `api.test.ts` (modo ligado e leitura pública) | 20 | Passou |
| CA-04 | `api.test.ts` (modo desligado) | 12 | Passou |
| CA-05 | `admin.test.ts` | 2 | Passou |
| CA-06 | `popup.test.ts` | 14 | Passou |
| CA-07 | `geocode.test.ts` | 12 | Passou |

**Verificação do teste de XSS:** com o escape desligado de propósito, 9 dos 14 testes de
`popup.test.ts` falharam. O código foi restaurado em seguida.

### Saída do `npm test`

```text
> descubra-piaui@0.1.0 test
> vitest run


 RUN  v4.1.12 ./DescubraPiaui


 Test Files  6 passed (6)
      Tests  99 passed (99)
   Start at  14:33:07
   Duration  1.69s (transform 425ms, setup 250ms, import 651ms, tests 304ms, environment 1.28s)
```

[PRINT] Terminal com o resultado do `npm test`.

## 3. Casos manuais

| ID | Caso | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|
| CM-01 | Home | Texto "pontos turísticos selecionados"; sem as três promessas; contador "90+"; "Explorar o Mapa" abriu `/mapa`; sem rolagem horizontal | Passou | [PRINT] |
| CM-02 | Mapa | Imagens do mapa carregadas; 29 cartões, 29 pontos representados nos marcadores e grupos, contador 29 | Passou | [PRINT] |
| CM-03 | Abas | Teresina 29, Explore o Piauí 66, retorno 29; endereço recebeu e perdeu `?regiao=piaui`; acesso direto mostrou 66 | Passou | [PRINT] |
| CM-04 | Busca | "museu": 4 na lista e no mapa; "zzzz": 0 e aviso de nenhum resultado; limpar: 29 | Passou | [PRINT] |
| CM-05 | Filtro | "Museu": 3 na lista e no mapa; segundo clique: 29 | Passou | [PRINT] |
| CM-06 | Popup | Abriu pelo card, fechou, reabriu no mesmo card e abriu pelo marcador; dois links para o Google Maps (destino não visitado) | Passou | [PRINT] |
| CM-07 | Lista | Altura da lista: 299 px (900), 256 px (667) e 256 px (500); botão lista/grade alternou | Passou | [PRINT] |
| CM-08 | Admin local | `/admin` abriu o dashboard (121 pontos); envio vazio bloqueado; só latitude: "Informe latitude e longitude juntas."; criação (122 linhas) e edição concluídas; dados restaurados depois | Passou | [PRINT] |
| CM-09 | Admin desligado | `/admin`, dashboard, lista e novo ponto: 404; POST, PUT, DELETE e `?all=true`: 403; `/api/points` e `/mapa`: 200 | Passou | [PRINT] |
| CM-10 | Celular 375 × 667 | Sem rolagem horizontal; lista 169 px e mapa 280 px; aba Piauí 66; filtro 3; busca 4; popup dentro do mapa; "Como chegar" visível após rolar o popup | Passou | [PRINT] |

## 4. Observações e riscos

Não são falhas dos casos acima, mas devem ser considerados:

1. No celular, a lista mostra cerca de um cartão e meio por vez.
2. O admin não pede senha; a única proteção é o modo local.
3. Não há botão para excluir pontos.
4. Salvar pelo admin reescreve `data/points.json` com outro tipo de quebra de linha.
5. O login com Firebase não foi testado e não funciona sem credenciais.
6. Há pontos em rascunho sem coordenadas, e telefones, horários e descrições não confirmados.
7. O `npm audit` aponta 4 alertas altos ligados à dependência do Firebase.
8. Não foram testados: celular real, outros navegadores, site publicado, desempenho e
   acessibilidade.
9. Os testes ainda não rodam automaticamente em um serviço de integração contínua.

## 5. Conclusões

Todos os casos planejados passaram no ambiente local. Os requisitos RF-01 a RF-12 e RNF-01
foram atendidos dentro do escopo testado.

Recomendação: o MVP está apto a seguir para publicação **sem** a variável `MODO_LOCAL`.
Antes da entrega, repetir no site publicado os casos CM-01 a CM-07, CM-09 e CM-10, este
último em um celular real, e anexar as capturas.
