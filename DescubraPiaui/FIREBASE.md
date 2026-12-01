# Firebase — situação e configuração

> ## Atenção
>
> - **O login não está ativo neste MVP.** Não há credenciais configuradas.
> - **O login não protege o admin.** Mesmo configurado, as telas do admin e a API não conferem
>   se há um usuário autenticado.
> - **A proteção atual é o `MODO_LOCAL`:** sem `MODO_LOCAL=true`, o admin retorna 404 e a API
>   recusa escrita e rascunhos (403). Nunca defina essa variável no site publicado.
> - **O script `scripts/migrate-to-firestore.js` não funciona.** Não o utilize.

Este guia serve de apoio para uma implementação futura do login.

## O que existe no código

| Item | Situação |
|---|---|
| `lib/firebase.ts` | Inicializa Authentication e Firestore no navegador |
| `app/admin/login/page.tsx` | Formulário de e-mail e senha; em caso de sucesso, vai ao dashboard |
| Verificação de sessão no admin e na API | Não existe |
| Uso do Firestore | Não existe: os dados vêm de `data/points.json` |

Sem as credenciais, abrir `/admin/login` gera o erro `auth/invalid-api-key`. No modo local,
`/admin` vai direto ao dashboard, sem passar pelo login.

## Configurar a tela de login (opcional, para desenvolvimento)

Os passos abaixo não foram testados neste projeto. Os nomes dos menus do console do Firebase
podem mudar.

1. Em https://console.firebase.google.com/, crie um projeto.
2. Adicione um aplicativo Web e copie as credenciais.
3. Em **Authentication**, ative o método **E-mail/senha** e crie um usuário.
4. Copie `.env.example` para `.env.local` e preencha:

   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=
   ```

5. Para usar o painel no seu computador, defina também `MODO_LOCAL=true`.
6. Reinicie `npm run dev` e abra http://localhost:3000/admin/login.

O arquivo `.env.local` não vai para o Git. As variáveis `NEXT_PUBLIC_*` ficam visíveis no
navegador; não coloque nelas chaves secretas.

## Por que o script de migração não funciona

Ao executar `node scripts/migrate-to-firestore.js`, ocorre `Cannot find module
'../lib/firebase'`: o script é JavaScript com `require` e o módulo é um arquivo TypeScript.
Além disso, `lib/firebase.ts` só cria a conexão com o Firestore no navegador. Uma migração
exigiria um script próprio para o servidor.

## O que falta para o login proteger o admin

1. Verificar a sessão **no servidor**, nas telas do admin e em POST, PUT e DELETE.
2. Definir quais usuários podem administrar.
3. Levar os dados para um banco (por exemplo, o Firestore) com regras de segurança testadas.
4. Só então liberar o admin fora do modo local.
