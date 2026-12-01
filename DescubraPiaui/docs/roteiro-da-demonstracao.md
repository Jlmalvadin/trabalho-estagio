# Roteiro da demonstração — 5 minutos

## Antes de começar

- [ ] Na pasta `DescubraPiaui`: `npm run build` e `npm start -- -H 127.0.0.1` (com
      `.env.local` contendo `MODO_LOCAL=true`, para mostrar o admin).
- [ ] Abrir `http://localhost:3000` e deixar um segundo terminal aberto na mesma pasta.
- [ ] Conferir a internet: o mapa depende dela.
- [ ] Ter capturas de tela de reserva.
- [ ] Executar `git status` e confirmar que não há alterações pendentes.

A opção `-H 127.0.0.1` é importante: sem ela, o `npm start` aceita conexões da rede, e em modo
local o admin não pede senha.

## Roteiro

| Tempo | O que mostrar | Fala |
|---|---|---|
| 0:00–0:30 | Página inicial | "O Descubra Piauí reúne pontos turísticos selecionados do estado em um só mapa." |
| 0:30–1:00 | "Explorar o Mapa" | "São 95 locais publicados. Os números nos círculos agrupam os que estão próximos." |
| 1:00–1:30 | Abas Teresina e Explore o Piauí | "Teresina tem 29 locais; o restante do estado, 66. Lista e mapa mudam juntos." |
| 1:30–2:15 | Buscar "museu", limpar, categoria Parque | "A busca e as categorias filtram a lista e os marcadores ao mesmo tempo." |
| 2:15–2:50 | Clicar em um card, popup, "Como chegar" | "Um clique abre os detalhes, com o endereço completo. 'Como chegar' leva ao Google Maps." |
| 2:50–3:20 | Modo celular (F12, 375 × 667) | "A tela se adapta ao celular: lista em cima, mapa embaixo." |
| 3:20–4:15 | `/admin`: lista; novo ponto com cidade; excluir esse ponto (confirmando) | "O painel só existe no computador da equipe: cria pontos com a cidade e exclui com confirmação. No site publicado, ele retorna 404 e a escrita é bloqueada." |
| 4:15–4:40 | Terminal: `npm test` | "São 123 testes automatizados, sem usar a rede e sem alterar os dados. O login e as fotos ficaram para depois, por decisão de escopo." |
| 4:40–5:00 | Encerramento | "Os próximos passos são completar os dados, incluir fotos, adotar login com banco de dados e automatizar os testes. Obrigado!" |

## Se algo falhar

| Problema | Saída |
|---|---|
| Mapa em branco (internet) | Mostrar as capturas e seguir com a explicação |
| `/admin` retorna 404 | Conferir `MODO_LOCAL=true` e reiniciar o servidor |
| Porta 3000 ocupada | Encerrar o outro servidor ou usar `npm start -- -p 3001` |
| Tempo curto | Pular o modo celular e mostrar o resultado dos testes por captura |
| Dados alterados pelo admin | Depois da apresentação: `git checkout -- data/points.json` |

## Perguntas prováveis

- **Por que não há login?** O MVP é somente leitura; a edição fica restrita à máquina local.
- **Por que não há fotos?** Nenhuma foi cadastrada ainda. O texto do site não as promete.
- **Os dados são oficiais?** Não. Parte dos telefones, horários e localizações precisa de
  confirmação.
- **O que do backlog foi entregue?** atendidos HU01–HU05, HU08, HU10, RF01–RF06, RF09, RF10 e RNF01–RNF06; parciais HU07 e RF08 (admin só no modo local; edição sem cidade); não atendidos, por decisão de escopo, HU06/RF07 (login) e HU09/RF11 (imagens).
