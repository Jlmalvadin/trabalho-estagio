# Roteiro do vídeo de demonstração — 3 a 5 minutos

Entrega online em 04/12/2026 (slides e vídeo de demonstração), sem apresentação ao vivo.
O vídeo é gravado com a tela e a voz de quem grava.

## Antes de gravar

- [ ] Na pasta `DescubraPiaui`: `npm run build` e `npm start -- -H 127.0.0.1` (com
      `.env.local` contendo `MODO_LOCAL=true`, para mostrar o admin).
- [ ] Abrir `http://localhost:3000` e deixar um segundo terminal aberto na mesma pasta.
- [ ] Conferir a internet: o mapa depende dela.
- [ ] Executar `git status` e confirmar que não há alterações pendentes.
- [ ] Fechar abas, notificações e janelas com dados pessoais; aumentar o zoom do navegador
      e a fonte do terminal para facilitar a leitura no vídeo.
- [ ] Testar o microfone com uma gravação curta.
- [ ] Ter capturas de tela de reserva.

A opção `-H 127.0.0.1` é importante: sem ela, o `npm start` aceita conexões da rede, e em modo
local o admin não pede senha.

**Dica:** grave cada parte separadamente e junte no fim. Se algo der errado, basta regravar a
parte.

## Partes do vídeo

| Parte | Tempo | O que mostrar | Fala |
|---|---|---|---|
| 1. Abertura | 0:00–0:30 | Página inicial | "Este é o Descubra Piauí, um mapa com pontos turísticos selecionados do estado, feito pela equipe no Estágio." |
| 2. Mapa e popup | 0:30–1:30 | "Explorar o Mapa"; abas Teresina e Explore o Piauí; clicar em um card; popup; "Como chegar" | "São 95 locais publicados: 29 em Teresina e 66 no restante do estado. Os números nos círculos agrupam locais próximos. Um clique abre os detalhes, com o endereço completo, e 'Como chegar' leva ao Google Maps." |
| 3. Busca e filtros | 1:30–2:15 | Buscar "museu", limpar, categoria Parque; opcional: modo celular (F12, 375 × 667) | "A busca e as categorias filtram a lista e os marcadores ao mesmo tempo. No celular, a lista fica em cima e o mapa embaixo." |
| 4. Admin local | 2:15–3:15 | `/admin`: lista; novo ponto com cidade; excluir esse ponto, confirmando | "O painel só funciona no computador da equipe. Aqui cadastro um ponto com a cidade e excluo com confirmação. No site publicado, o painel não existe e a escrita é bloqueada." |
| 5. Testes e documentação | 3:15–4:00 | Terminal: `npm test`; pasta `docs/` | "São 123 testes automatizados, sem usar a rede e sem alterar os dados. A documentação traz o plano e o relatório de testes e a rastreabilidade do backlog." |
| 6. Limitações e recomendações | 4:00–4:45 | Slide de limitações ou a seção 12 da documentação técnica | "O login e as fotos ficaram para depois, por decisão de escopo; o admin está protegido pelo modo local. O projeto não terá continuidade; como recomendações para uma evolução futura, ficam completar os dados, incluir fotos, adotar login com banco de dados e automatizar os testes." |

Para ficar perto de 3 minutos, encurte as falas e deixe o modo celular de fora.

## Se algo falhar (plano B)

| Problema | Saída |
|---|---|
| Mapa em branco (internet) | Usar as capturas de tela na parte afetada e narrar por cima |
| `/admin` retorna 404 | Conferir `MODO_LOCAL=true` e reiniciar o servidor |
| Porta 3000 ocupada | Encerrar o outro servidor ou usar `npm start -- -H 127.0.0.1 -p 3001` |
| Vídeo passou de 5 minutos | Cortar o modo celular e encurtar a parte de testes |
| Erro durante a gravação | Regravar só a parte afetada |
| Dados alterados pelo admin | Depois de gravar: `git checkout -- data/points.json` |

## Perguntas que o vídeo deve responder

- **Por que não há login?** O MVP é somente leitura; a edição fica restrita à máquina local.
- **Por que não há fotos?** Nenhuma foi cadastrada ainda. O texto do site não as promete.
- **Os dados são oficiais?** Não. Parte dos telefones, horários e localizações precisa de
  confirmação.
- **O que do backlog foi entregue?** Atendidos HU01–HU05, HU08, HU10, RF01–RF06, RF09, RF10 e
  RNF01–RNF06; parciais HU07 e RF08 (admin só no modo local; edição sem cidade); não atendidos,
  por decisão de escopo, HU06/RF07 (login) e HU09/RF11 (imagens).
