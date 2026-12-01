# Histórico de mudanças — Descubra Piauí

As entradas de 2026 seguem o histórico do Git. As mudanças mais recentes aparecem primeiro.

## 01/12/2026 — Ajustes do backlog

### Funcionalidades

- Botão **Excluir** na lista do admin, com confirmação e chamada ao `DELETE` da API
  (HU07/RF08; funciona apenas no modo local).
- Campo **Cidade** no formulário de novo ponto; em branco, o ponto fica em Teresina. A tela de
  editar ainda não tem esse campo.
- Popup do mapa mostra o **endereço completo** (logradouro, bairro, cidade, PI e CEP), com o
  escape contra XSS mantido (RF05).
- Intervalo mínimo de **1100 ms** entre quaisquer chamadas ao Nominatim, com controle global no
  processo do servidor (RNF01), em `lib/nominatimThrottle.ts`.
- Testes automatizados ampliados de 99 para 123.

### Documentação

- Documentação técnica: rastreabilidade backlog × implementação, backlog revisado e gestão do
  projeto (MoSCoW, fases e WBS da Entrega 1).
- Plano e relatório de testes ligados a HU, RF e RNF, com matriz requisito → casos.
- Apresentação, roteiro da demonstração, manual do usuário e README atualizados.

## 01/12/2026 — Documentação

- Documentação técnica, manual do usuário, roteiro da demonstração e esqueleto da
  apresentação em `docs/`.
- README da raiz do repositório reescrito.
- Limpeza dos documentos antigos e atualização deste histórico e do guia do Firebase.

## 01/12/2026 — Testes

- Testes automatizados com Vitest (`npm test`): filtro e busca, validação, API nos dois modos,
  acesso ao admin, XSS no popup e geocodificação simulada.
- Plano e relatório de testes em `docs/`.
- HTML do popup movido para `lib/popupContent.ts`.
- Altura mínima da lista lateral em telas baixas.
- Texto da página inicial passa a falar em pontos turísticos selecionados.

## 01/12/2026 — Estabilização do MVP

### Correções

- `npm run build` volta a passar: as telas de novo e editar usam a API.
- Busca e categorias filtram também os marcadores do mapa.
- Clique no card abre o popup do marcador.
- Layout do mapa e da lista no celular.
- Erros e avisos do lint corrigidos (o script de migração antigo ficou fora da análise).

### Segurança

- Next.js 16.4.6 e React 19.3.1, com `npm audit fix`. Restaram 4 alertas altos ligados ao
  Firebase.
- Conteúdo do popup escapado contra XSS.
- Validação de dados na API.
- Escrita, rascunhos e admin restritos ao modo local (`MODO_LOCAL=true`).
- Contato pessoal removido do código, do `package.json` e dos README.

### Outras mudanças

- Pontos turísticos ampliados e revisados: 121 cadastrados, 95 publicados.
- `/admin` redireciona para o dashboard no modo local.
- Página inicial deixa de prometer fotos.
- Inclusão do `.gitignore`.

## 27/10/2026

- README adicionado à raiz do repositório.

## 27/09/2026

- Primeiro envio do projeto ao repositório.

## Registros anteriores ao repositório

As versões abaixo foram anotadas no changelog original. Elas são anteriores ao histórico do Git,
por isso as datas não puderam ser conferidas.

### 2.0.0 — 11/11/2025

- Ampliação de 3 para 15 pontos turísticos.
- Barra lateral com filtro por categoria, alternância entre lista e grade e busca.
- Botão "Ver Todos", contador de pontos no mapa e popups redesenhados.
- Animações em CSS.

### 1.0.0 — 10/11/2025

- Mapa com Leaflet e agrupamento de marcadores, popups, busca e filtros.
- API de pontos (GET, POST, PUT, DELETE) com dados em JSON.
- Geocodificação com Nominatim (endereço, CEP e bairro).
- Integração com imagens do Google Drive e configuração inicial do Firebase.
