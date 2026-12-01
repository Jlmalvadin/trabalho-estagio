# Apresentação — Descubra Piauí

Esqueleto com 10 slides. Itens marcados com **[PREENCHER]** dependem de informações da equipe.

---

## 1. Descubra Piauí

- Mapa de pontos turísticos do Piauí
- Equipe: **[PREENCHER]**
- Disciplina ou estágio, orientação e data: **[PREENCHER]**

---

## 2. Problema

- Informações sobre atrativos do estado aparecem espalhadas em várias fontes
- É difícil visualizar onde ficam e o que há por perto
- Público-alvo e evidência do problema: **[PREENCHER / CONFIRMAR]**

---

## 3. Solução

- Mapa interativo com 95 pontos publicados (29 em Teresina, 66 no restante do estado)
- Abas, busca, filtro por categoria, popup e "Como chegar"
- Uso no computador e no celular, sem cadastro
- **[PRINT]** tela do mapa

---

## 4. Escopo do MVP

- **Entra:** site público somente leitura e admin local
- **Fica para depois:** login, banco de dados, fotos e edição online

---

## 5. Scrum

- Papéis (Product Owner, Scrum Master, time): **[PREENCHER]**
- Duração e quantidade de sprints: **[PREENCHER]**
- Product backlog (principais itens): **[PREENCHER]**
- Entregas por sprint e quadro de tarefas: **[PREENCHER] [PRINT]**
- Cerimônias realizadas e lições da retrospectiva: **[PREENCHER]**
- Apoio do histórico do Git: início em 27/09, revisão do README em 27/10, estabilização e
  testes em 01/12; entrega em 04/12

---

## 6. Arquitetura

- Next.js e React, com mapa em Leaflet e OpenStreetMap
- API em `/api/points` e dados em `data/points.json`
- `MODO_LOCAL` restringe a escrita e o admin à máquina local
- **[PRINT]** diagrama da [documentação técnica](documentacao-tecnica.md)

---

## 7. Demonstração

- Home, mapa, abas, busca e filtro
- Popup e "Como chegar"
- Celular
- Admin local
- Ver o [roteiro de 5 minutos](roteiro-da-demonstracao.md)

---

## 8. Testes

- 99 testes automatizados (Vitest): filtro, validação, API nos dois modos, admin, XSS e
  geocodificação simulada
- 10 casos manuais, incluindo celular simulado em 375 px
- Build e lint sem erros
- Quem executou os casos manuais: **[PREENCHER]** (ver o
  [relatório](relatorio-de-testes.md))
- **[PRINT]** saída do `npm test`

---

## 9. Limitações

- Sem fotos, sem login e sem botão de excluir
- 26 rascunhos, 25 deles sem coordenadas
- Telefones, horários e parte das localizações não confirmados
- Gravação em JSON não funciona em hospedagem somente leitura
- 4 alertas no `npm audit` (via Firebase) e sem CI

---

## 10. Próximos passos

- Confirmar dados e completar os rascunhos
- Incluir fotos com licença de uso e crédito
- Login verificado no servidor e banco de dados
- Excluir pontos e escolher a cidade no admin
- CI para build, lint e testes
- Testar em celulares reais
