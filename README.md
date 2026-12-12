# Mesa Ninja

Companheiro digital para uma mesa de RPG de Naruto: o mestre cria uma mesa e
recebe um código; cada jogador entra com o **nome do personagem** e esse
código. Toda alteração de ficha feita por um jogador (PV, atributos,
inventário, jutsus, XP, imagem, descrição — tudo exceto anotações) vira um
pedido pendente que só é aplicado depois que o mestre aprova, individualmente
ou em lote. O mestre pode marcar campos específicos (ex: PV) para
auto-aprovação, e sempre pode editar qualquer ficha diretamente, sem fila.

> **Dados de regras**: os clãs, classes e condições em `src/data/` são um
> placeholder recuperado de uma versão antiga do projeto. Veja
> `src/data/README.md` — serão substituídos pelas regras definitivas.

## Stack

React + Vite + TypeScript, Firebase (Auth anônima + Firestore com listeners
em tempo real + uma Cloud Function). Mesma arquitetura usada no Shadowlords
Mesa.

## Configurar o Firebase

1. Crie um projeto **novo** em https://console.firebase.google.com (não
   reaproveite o projeto de outra mesa).
2. Ative **Authentication → Sign-in method → Anônimo**.
3. Ative **Firestore Database** (modo produção).
4. Em **Configurações do Projeto → Geral → Seus apps**, crie um app Web e
   copie as chaves do SDK.
5. Copie `.env.example` para `.env` e preencha os valores.
6. O projeto precisa do plano **Blaze** (Cloud Functions não existe no
   plano grátis; o uso de uma mesa fica dentro da cota grátis do Blaze).
7. Publique, nesta ordem (requer `npm i -g firebase-tools` e `firebase
   login` / `firebase use --add` apontando pro projeto criado):
   - a função: `npm --prefix functions install` e `firebase deploy --only functions`;
   - o app: `npm run build` e `firebase deploy --only hosting`;
   - as regras: `firebase deploy --only firestore:rules`.

### Selo de mestre

As regras do banco reconhecem o mestre pelo **selo no login** (custom
claims `mestre` = lista das mesas, `admin` = super administrador), e não
lendo a mesa a cada regra — isso deixava o conjunto pesado demais para o
compilador do Firestore. Só o servidor grava o selo: a função
`atualizarSelos` (`functions/src`) calcula tudo do banco (mesas com
`gmUid` da pessoa e o crachá em `/superAdmins`). O app chama a função ao
abrir uma mesa da qual é mestre e o selo ainda não a tem
(`src/components/PortaoDoMestre.tsx`).

Projeto que já tinha mesas antes do selo: rode a migração uma vez, antes de
publicar as regras novas:

```bash
npm --prefix functions run build
GOOGLE_APPLICATION_CREDENTIALS=caminho/da/chave.json npm --prefix functions run migrar-selos
```

Para testar localmente: `firebase emulators:start --only firestore,auth,functions
--project demo-ninja-mesa` (com `npm --prefix functions run build` antes) e
`VITE_USE_FIREBASE_EMULATOR=true npm run dev`.

## Rodar localmente

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
```

Gera a pasta `dist/`, publicável em qualquer hosting estático (Firebase
Hosting, Vercel, Netlify...). Para Firebase Hosting: `firebase deploy
--only hosting` depois do build.
