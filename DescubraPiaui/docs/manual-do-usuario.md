# Manual do usuário — Descubra Piauí

Um mapa para conhecer pontos turísticos do Piauí. Não precisa de cadastro nem senha.
O site não está publicado na internet: ele roda no computador onde foi instalado, e o mapa
precisa de internet para carregar.

## 1. Abrir o site

É preciso ter o Node.js e uma cópia do projeto; os detalhes estão no
[README](../../README.md).

1. Na pasta `DescubraPiaui`, instale uma vez com `npm install`.
2. Para abrir, rode `npm run dev` e deixe essa janela aberta.
3. No navegador do mesmo computador (por exemplo, o Chrome), abra **http://localhost:3000**.
4. Na página inicial, clique em **Explorar o Mapa**.

[PRINT] Página inicial com o botão "Explorar o Mapa".

## 2. Conhecer a tela do mapa

Com a janela do navegador estreita, a tela muda para o formato de celular.

| Onde | Tela larga | Tela estreita (como a de celular) |
|---|---|---|
| Lista de locais, busca e categorias | À esquerda | Em cima |
| Mapa | À direita | Embaixo |

No mapa:

- **+** e **−** aproximam e afastam. Numa tela de toque, você também pode usar dois dedos.
- Um **círculo com número** reúne vários locais próximos. Toque nele para ver cada um.
- **Ver Todos** mostra todos os locais da lista.
- **Centralizar** volta para Teresina (aparece só na aba Teresina).

[PRINT] Tela do mapa.

## 3. Escolher a região (abas)

No alto da lista há duas opções:

- **Teresina:** locais da capital.
- **Explore o Piauí:** locais das outras cidades.

Toque na aba desejada. A lista e o mapa mudam juntos.

[PRINT] Aba "Explore o Piauí" selecionada.

## 4. Buscar um local

1. Toque em **Buscar ponto turístico...**
2. Digite um nome, bairro, cidade ou assunto. Exemplo: **museu**.
3. A lista e o mapa mostram apenas o que combina.
4. Para limpar, toque no **X** do campo.

Se aparecer **Nenhum resultado encontrado**, confira a escrita (os acentos fazem diferença) ou
troque de aba. A busca vale para a aba aberta.

[PRINT] Busca por "museu".

## 5. Filtrar por categoria

1. Abaixo da busca, escolha uma categoria, como **Museu**, **Parque** ou **Praia**.
   Em tela estreita, deslize a linha para o lado para ver todas.
2. Para voltar a ver tudo, toque em **Todos** ou na mesma categoria outra vez.

O número ao lado de cada categoria indica quantos locais há na aba.

[PRINT] Filtro de categoria selecionado.

## 6. Ver os detalhes de um local (popup)

Toque em um local da **lista** ou em um **marcador** do mapa. Abre uma janelinha com nome,
categoria, endereço completo e descrição. Alguns locais mostram também telefone e horário.

- Em tela estreita, **role dentro da janelinha** para ver o restante.
- Para fechar, toque no **×**.

> Telefones e horários podem estar desatualizados. Confirme antes de sair.
> O site não tem fotos dos locais.

[PRINT] Janelinha de um local aberta.

## 7. Como chegar

1. Na janelinha do local, toque em **Como chegar**.
2. O **Google Maps** abre em outra aba ou no aplicativo.
3. Informe de onde você vai sair, se for pedido, e siga a rota.

O botão com a **lupa** apenas procura o local no Google Maps.

> Algumas localizações são aproximadas. Confira o destino antes de viajar.

[PRINT] Botão "Como chegar" e o Google Maps aberto.

## Problemas comuns

| Problema | O que fazer |
|---|---|
| O mapa não aparece | Verifique a internet e atualize a página |
| A página não abre | Confira se `npm run dev` continua rodando |
| Um local não está na lista | Troque de aba, limpe a busca e toque em **Todos** |
| A janelinha cobre o mapa | Toque no **×** para fechar |
