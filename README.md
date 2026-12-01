# Descubra Piauí

Mapa web de pontos turísticos selecionados do Piauí, com abas para Teresina e para o restante do
estado, lista, busca, filtro por categoria, popup com endereço completo e atalho "Como chegar"
para o Google Maps.

O código está na pasta [`DescubraPiaui/`](DescubraPiaui).

Projeto acadêmico do Estágio, com tema proposto pelo professor Mauro. Não há continuidade
prevista nem versão publicada: o uso é local (veja [Instalar](#instalar) e [Rodar](#rodar)).

## Escopo do MVP

| Incluído | Não incluído |
|---|---|
| Página inicial e mapa públicos, somente leitura | Edição de dados fora do modo local |
| Abas, lista, busca, filtro e popup | Login e banco de dados |
| Layout para computador e celular | Fotos dos locais |
| Admin local: listar, criar (com cidade), editar e excluir | Campo cidade na tela de editar |

Dados atuais: 95 pontos publicados e 26 rascunhos, em `DescubraPiaui/data/points.json`.
Telefones, horários e parte das localizações ainda precisam de confirmação.

**Status do backlog da Entrega 1:** atendidos HU01–HU05, HU08, HU10, RF01–RF06, RF09, RF10 e RNF01–RNF06; parciais HU07 e RF08 (admin só no modo local; edição sem cidade); não atendidos, por decisão de escopo, HU06/RF07 (login) e HU09/RF11 (imagens). Detalhes na
[documentação técnica](DescubraPiaui/docs/documentacao-tecnica.md) (seção 12).

## Requisitos

- Node.js 24.15 ou superior na linha 24, 22.22.2 ou superior na linha 22, ou 26+
  (testado com 24.16.0)
- npm
- Internet para carregar o mapa

## Instalar

```bash
git clone https://github.com/Jlmalvadin/trabalho-estagio.git
cd trabalho-estagio/DescubraPiaui
npm ci
```

## Rodar

```bash
npm run dev
```

Abra http://localhost:3000. O servidor de desenvolvimento aceita acesso só do próprio
computador.

Versão de produção:

```bash
npm run build
npm start
```

### Admin local (opcional)

1. Copie `.env.example` para `.env.local`.
2. Defina `MODO_LOCAL=true`.
3. Reinicie o servidor e abra http://localhost:3000/admin.

> **Atenção:** o admin não pede senha. Use o modo local apenas no seu computador e **nunca**
> defina `MODO_LOCAL=true` em um site publicado. Como o `npm start` aceita conexões da rede, em
> modo local use `npm start -- -H 127.0.0.1`.
>
> Salvar ou excluir no admin altera `data/points.json`.

## Testar

```bash
npm test
npm run lint
npm run build
```

São 123 testes automatizados; eles não usam a rede e não alteram `data/points.json`.

## Se for publicado

O projeto não foi publicado. Caso alguém o publique numa evolução futura:

- Defina a pasta raiz do projeto como `DescubraPiaui`.
- Não crie a variável `MODO_LOCAL`.
- Para atualizar o conteúdo, edite os dados localmente, faça commit e publique novamente.

## Documentação

- [Documentação técnica](DescubraPiaui/docs/documentacao-tecnica.md)
- [Manual do usuário](DescubraPiaui/docs/manual-do-usuario.md)
- [Plano de testes](DescubraPiaui/docs/plano-de-testes.md)
- [Relatório de testes](DescubraPiaui/docs/relatorio-de-testes.md)
- [Roteiro do vídeo de demonstração](DescubraPiaui/docs/roteiro-da-demonstracao.md)
- [Apresentação](DescubraPiaui/docs/apresentacao.md)

Entrega: Estágio, professor Mauro, em 04/12/2026, de forma online (slides e vídeo de
demonstração).

## Créditos

Equipe Descubra Piauí:

- João Lucas Martins Silva Carvalho
- João Gabriel Silva Rabelo
- Vitor Daniel Alves Mousinho
- João Tiago Lima Carvalho

O projeto seguiu um **Scrum adaptado**, sem papéis formais: João Lucas Martins Silva Carvalho
conduziu a maior parte do desenvolvimento, e os demais integrantes revisaram e ajustaram o
trabalho. Detalhes na [documentação técnica](DescubraPiaui/docs/documentacao-tecnica.md)
(seção 13).

Mapa © colaboradores do
[OpenStreetMap](https://www.openstreetmap.org/copyright).
