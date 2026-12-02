# Apresentação — Descubra Piauí

Esqueleto com 10 slides para a entrega online (slides e vídeo de demonstração), sem
apresentação ao vivo.

---

## 1. Descubra Piauí

- Mapa de pontos turísticos do Piauí
- Equipe:
  - Product Owner: Vitor Daniel Alves Mousinho
  - Scrum Master: João Tiago Lima Carvalho
  - Desenvolvedores: João Lucas Martins Silva Carvalho e João Gabriel Silva Rabelo
- Disciplina: Estágio
- Professor: Mauro
- Data: 04/12/2026, entrega online (slides e vídeo de demonstração)
- Público: professor Mauro
- Tema proposto pelo professor Mauro; projeto acadêmico, sem continuidade prevista

---

## 2. Problema

- As informações turísticas do Piauí estão dispersas em portais desatualizados e redes sociais,
  muitas vezes sem coordenadas, horários claros ou categorização
- Público-alvo do produto:
  - **Turista ou visitante:** localizar atrativos, ver horários e telefones, traçar rotas
  - **Morador local:** filtrar por categoria e descobrir locais
  - **Administrador ou curador:** cadastrar e atualizar pontos

---

## 3. Solução

- Mapa interativo com 95 pontos publicados (29 em Teresina, 66 no restante do estado)
- Abas, busca, filtro por categoria, popup com endereço completo e "Como chegar"
- Uso no computador e no celular, sem cadastro
- **[PRINT]** tela do mapa

---

## 4. Escopo do MVP

- **Entra:** site público somente leitura e admin local (criar com cidade, editar e excluir)
- **Fica para depois:** login, banco de dados, fotos e edição online

---

## 5. Gestão: Scrum adaptado

- Papéis: Vitor Daniel Alves Mousinho (Product Owner), João Tiago Lima Carvalho (Scrum
  Master), João Lucas Martins Silva Carvalho e João Gabriel Silva Rabelo (desenvolvedores)
- Todos os integrantes participaram de todas as etapas do projeto.
- Reuniões de alinhamento e revisão presenciais e online (Discord), durante o período do
  projeto; datas e quantidade não foram registradas
- Backlog da Entrega 1: HU01–HU10, RF01–RF11, RNF01–RNF06
- MoSCoW: HU01–HU07 Must Have; HU08–HU10 Should Have
- Cronograma em 5 fases (semanas 1 a 5+) e WBS em 5 módulos (A a E)
- Backlog revisado: login (HU06/RF07) e imagens (HU09/RF11) adiados
- Entregas incrementais, agrupadas por data no histórico do Git
- Não usados formalmente: sprints de duração fixa e cerimônias
- Recomendação para uma evolução futura: formalizar as cerimônias do Scrum e trabalhar em
  sprints de duração fixa
- Entregas: código-base enviado ao repositório em 27/09; fase final de estabilização, testes e
  documentação em 01/12 (ver `git log`); entrega em 04/12
- Detalhes na [documentação técnica, seção 13](documentacao-tecnica.md)

---

## 6. Arquitetura

- Next.js e React, com mapa em Leaflet e OpenStreetMap
- API em `/api/points` e dados em `data/points.json`
- `MODO_LOCAL` restringe a escrita e o admin à máquina local
- **[PRINT]** diagrama da [documentação técnica](documentacao-tecnica.md)

---

## 7. Vídeo de demonstração

- Home, mapa, abas, busca e filtro
- Popup e "Como chegar"
- Celular
- Admin local: novo ponto com cidade e exclusão com confirmação
- Vídeo gravado de 3 a 5 minutos: ver o [roteiro](roteiro-da-demonstracao.md)

---

## 8. Testes

- 123 testes automatizados (Vitest): filtro, validação, API nos dois modos, admin, exclusão,
  cidade, XSS, endereço no popup e geocodificação com intervalo de 1100 ms
- 14 casos manuais, incluindo celular simulado em 375 e 508 px
- Matriz requisito → casos no [plano de testes](plano-de-testes.md)
- Build e lint sem erros
- Casos manuais: CM-01 a CM-10 pelo Claude Code (assistente de IA) e CM-11 a CM-14 por
  João Lucas Martins Silva Carvalho; todos passaram (ver o
  [relatório](relatorio-de-testes.md))
- **[PRINT]** saída do `npm test`

---

## 9. Limitações e status do backlog

- Backlog: atendidos HU01–HU05, HU08, HU10, RF01–RF06, RF09, RF10 e RNF01–RNF06; parciais HU07 e RF08 (admin só no modo local; edição sem cidade); não atendidos, por decisão de escopo, HU06/RF07 (login) e HU09/RF11 (imagens).
- Sem fotos e sem login; admin só no modo local
- Tela de editar sem o campo cidade
- 26 rascunhos, 25 deles sem coordenadas
- Telefones, horários e parte das localizações não confirmados
- Gravação em JSON não funciona em hospedagem somente leitura
- 4 alertas no `npm audit` (via Firebase) e sem CI

---

## 10. Recomendações para uma evolução futura

- O projeto não terá continuidade; estes itens ficam como recomendações
- Confirmar dados e completar os rascunhos
- Incluir fotos com licença de uso e crédito
- Login verificado no servidor e banco de dados
- Campo cidade na tela de editar
- CI para build, lint e testes
- Testar em celulares reais
