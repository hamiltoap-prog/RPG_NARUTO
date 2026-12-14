# Transferência de melhorias: Mesa Ninja → Shadow Lords

> **Para quem vai ler (outra IA/outro chat):**
> - Este documento descreve melhorias feitas no app **Mesa Ninja**, companheiro de um RPG de mesa caseiro de Naruto. Elas devem ser **replicadas no Shadow Lords**, outro sistema de RPG do mesmo autor, muito parecido.
> - O objetivo é que você implemente cada item **no código do Shadow Lords**, respeitando o que já existe lá: nomes de coleções, componentes, estilo visual e regras do sistema.
> - Os caminhos de arquivo citados são os do Mesa Ninja e servem só de referência. Procure o equivalente no Shadow Lords antes de criar algo novo.
> - Escreva a interface, os comentários e as mensagens de commit **em português**, como no projeto original.
> - Os itens marcados **[ADAPTAR ÀS REGRAS]** dependem das regras da casa do Shadow Lords. Implemente a estrutura e **pergunte ao mestre** os números (atributos, perícias, CDs, tabelas, moeda, catálogos) antes de inventar valores.

---

## 0. Contexto técnico do Mesa Ninja (para comparar)

| Peça | Como é no Mesa Ninja |
|---|---|
| Front | React 19 + Vite + TypeScript + Tailwind v4 |
| Banco | Firebase Firestore. Tudo da mesa fica em `tables/{tableId}/...` |
| Login | Mestre com email/senha. Jogador com login anônimo |
| Servidor | Cloud Functions (plano Blaze), região `us-central1` |
| Hospedagem | Firebase Hosting |
| Checagens | `npx tsc -b --force`, `npx oxlint`, checagens puras em `src/lib/__checks__/*.check.ts` rodadas com `tsx` |

**Organização que vale copiar:**
- **Lógica pura** em `src/lib/*.ts`, sem React e sem Firebase. Assim dá para testar com scripts simples.
- **Acesso ao banco** em `src/lib/store.ts`, com funções `listenX`/`saveX`/`createX`.
- **Telas e componentes** em `src/pages` e `src/components`.
- **Seletores `data-*`** nos elementos importantes (`data-aba-controle`, `data-giro-regua`...). Os testes e2e com Playwright dependem deles.

### Ordem sugerida de implementação

1. **Item 33: selo de mestre.** Várias regras abaixo usam `isGM(tableId)`. Se o Shadow Lords já tem um `isGM` que lê o documento da mesa, tudo funciona igual. O selo é uma melhoria de desempenho e de robustez das regras.
2. **Item 7: peças ocultas.** Os itens 14, 17 e 23 usam essas peças.
3. **Item 34: ícones, ficha no celular e cache do index.** É base visual.
4. Voz e comunicação: itens 1 a 5.
5. Mesa: itens 6, 8, 9, 10, 13, 14, 15, 16, 17 e 18.
6. Itens que dependem das regras: 20, 22, 23 e 24.

---

## H. Infraestrutura

### Item 33: selo de mestre no login (custom claims + Cloud Function)

**Problema que resolve**
- Antes, toda regra do Firestore que perguntava "é o mestre?" fazia `get()` do documento da mesa e comparava `gmUid`.
- Com dezenas de regras, o conjunto ficou pesado demais e o compilador de regras do Firestore começou a recusar o deploy.
- Além disso, cada `get()` conta como leitura.

**Solução**
- O "é mestre" vai gravado no próprio login, nas *custom claims* do Firebase Auth.
- A regra só lê `request.auth.token`, sem acessar o banco.

**Regras**

```
function signedIn() { return request.auth != null; }

function isGM(tableId) {
  return signedIn() &&
    (tableId in request.auth.token.get('mestre', []) ||
      request.auth.token.get('admin', false) == true);
}
```

**Servidor** (`functions/src/selos.ts` e `functions/src/index.ts`)

```ts
export interface Selos { mestre: string[]; admin?: true }
const LIMITE_DE_BYTES = 900 // o Firebase aceita até 1000 bytes de claims

// Ordena as mesas da mais nova para a mais velha e põe IDs enquanto couber.
export function montarSelos(mesas: {id: string; createdAt: number}[], admin: boolean): Selos {
  const ordenadas = [...mesas].sort((a, b) => b.createdAt - a.createdAt)
  const mestre: string[] = []
  for (const m of ordenadas) {
    if (mestre.includes(m.id)) continue
    const tentativa = { mestre: [...mestre, m.id], ...(admin ? { admin: true } : {}) }
    if (Buffer.byteLength(JSON.stringify(tentativa)) > LIMITE_DE_BYTES) break
    mestre.push(m.id)
  }
  return admin ? { mestre, admin: true } : { mestre }
}

// Calcula SÓ a partir do banco; não aceita nada vindo do navegador.
export async function selosDe(db, uid) {
  const [mesas, cracha] = await Promise.all([
    db.collection('tables').where('gmUid', '==', uid).select('createdAt').get(),
    db.collection('superAdmins').doc(uid).get(),
  ])
  return montarSelos(mesas.docs.map(d => ({ id: d.id, createdAt: Number(d.get('createdAt')) || 0 })), cracha.exists)
}

export const atualizarSelos = onCall({ region: 'us-central1', maxInstances: 5, memory: '256MiB', timeoutSeconds: 30 }, async (req) => {
  const uid = req.auth?.uid
  if (!uid) throw new HttpsError('unauthenticated', 'Entre no app antes.')
  const selos = await selosDe(getFirestore(), uid)
  await getAuth().setCustomUserClaims(uid, { ...selos })
  return selos
})
```

**Cliente** (`src/lib/seloDeMestre.ts`)

```ts
async function temSelo(alvo, renovar = false) {
  const { claims } = await auth.currentUser.getIdTokenResult(renovar)
  if ('admin' in alvo) return claims.admin === true
  return Array.isArray(claims.mestre) && claims.mestre.includes(alvo.mesa)
}
export async function garantirSelo(alvo: { mesa: string } | { admin: true }) {
  if (await temSelo(alvo)) return
  await httpsCallable(functions, 'atualizarSelos')()
  if (!(await temSelo(alvo, true))) throw new Error('O servidor não confirmou o acesso de mestre a esta mesa.')
}
```

**Portão** (`src/components/PortaoDoMestre.tsx`)
- Envolve **todas as rotas da mesa**: ficha, tela de jogo, mapa, controle.
- Ao entrar, lê a mesa. Se `mesa.gmUid === uid`, chama `garantirSelo({mesa})` e só então renderiza os filhos.
- Jogador passa direto.
- Enquanto confere, mostra "Abrindo a mesa...". Se der erro, mostra a mensagem e o botão "Tentar de novo".

**Armadilhas**
- **Mesa recém-criada:** o selo ainda não tem a mesa. Depois de criar, chame `garantirSelo`; o portão já faz isso ao entrar na mesa.
- **Renovar o token é obrigatório:** sem `getIdTokenResult(true)` depois da função, o token antigo continua sem a mesa por até 1 hora.
- **Sem o portão,** a tela do mestre começa a ler e gravar antes do selo, e o banco recusa tudo.
- **Contas antigas:** rode um script de migração (`migrarSelos`) com o Admin SDK que chama `selosDe` + `setCustomUserClaims` para cada `gmUid` existente.
- **Mudança de dono:** se o mestre da mesa mudar, a função precisa ser chamada de novo para os dois.
- **Super admin:** é marcado por um documento em `/superAdmins/{uid}`, gravado só pelo console ou pelo Admin SDK.

### Item 34: ícones SVG, ficha no celular e cache do index

**Ícones**
- Um componente `Icone` com SVGs inline (traço, `stroke="currentColor"`, `fill="none"`, 24×24).
- Recebe `nome` e `className`. A cor vem do texto (`currentColor`), então funciona em qualquer botão sem trocar arquivos.
- Substitui os emojis da interface, que mudam de aparência em cada sistema e às vezes nem aparecem.
- Os nomes ficam num objeto `ICONES`, e `type NomeDoIcone = keyof typeof ICONES` dá o autocompletar. Alguns do Mesa Ninja: `dado`, `mapa`, `olho`, `olhoFechado`, `lupa`, `som`, `mudo`, `microfoneMudo`, `chat`, `espadas`, `mixer`, `imagem`, `fechar`, `check`, `mais`, `menos`.

**Ficha no celular**
- Abaixo de `sm` (640px), as abas da ficha saem do topo e viram uma **barra fixa embaixo**: `fixed bottom-0 inset-x-0`, com ícone e rótulo curto.
- O conteúdo ganha `padding-bottom` para não ficar escondido atrás da barra.
- Também use `env(safe-area-inset-bottom)` no padding da barra, por causa do iPhone.

**Cache do index** (`firebase.json`)
- Sem isso, o navegador guardava o `index.html` velho e os jogadores não viam a versão nova depois do deploy.

```json
"hosting": {
  "headers": [
    { "source": "**", "headers": [{ "key": "Cache-Control", "value": "no-cache" }] },
    { "source": "/assets/**", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] }
  ]
}
```

- O Vite gera os arquivos em `/assets/` com hash no nome, então podem ficar guardados para sempre.
- O index precisa ser revalidado sempre (`no-cache` revalida, não proíbe o cache).
- A ordem importa: a regra mais específica vem depois.

---

## A. Voz e comunicação (itens 1 a 5)

Visão geral:
- Call de voz **entre os navegadores (WebRTC, em malha)**, sem servidor de mídia.
- O Firestore serve só de "correio" para presença e sinais de conexão.
- O áudio vai direto de um navegador ao outro.

### Item 1: call de voz WebRTC

**Arquivos de referência**
- `src/lib/voz.ts`: lógica pura.
- `src/lib/vozMotor.ts`: classe `MotorDeVoz`, que fala com o WebRTC e o Web Audio.
- `src/components/voz/VozProvider.tsx`: contexto React.
- Componentes da barra e do painel da call.

**Dados no Firestore**

```
tables/{mesa}/voz/{uid}          presença de quem está na call
  { uid, nome, characterId?, ehMestre, mudo, sessao, vistoEm, entrouEm }

tables/{mesa}/vozSinais/{id}     oferta/resposta de conexão (apagado depois de usado)
  { de, para, sessaoDe, sessaoPara, tipo: 'oferta'|'resposta', sdp, criadoEm }
```

**Regras**

```
match /voz/{uid} {
  allow read: if signedIn();
  allow create, update: if signedIn() && request.auth.uid == uid && request.resource.data.uid == uid;
  allow delete: if signedIn() && (request.auth.uid == uid || isGM(tableId));
}
match /vozSinais/{sinalId} {
  allow read: if signedIn() && (resource.data.para == request.auth.uid || resource.data.de == request.auth.uid);
  allow create: if signedIn() && request.resource.data.de == request.auth.uid;
  allow delete: if signedIn() && (resource.data.para == request.auth.uid || resource.data.de == request.auth.uid || isGM(tableId));
}
```

**Constantes e funções puras** (`voz.ts`)

```ts
export const BATIDA_MS = 20_000      // cada um regrava a própria presença a cada 20 s
export const SUMIU_MS = 65_000       // sem mudança há 65 s = saiu (caiu a aba, fechou o celular)
export const MAXIMO_NA_SALA = 8      // malha: cada um manda áudio para todos; acima disso pesa
export const LIMIAR_COMECA = 0.025   // RMS para "começou a falar"
export const LIMIAR_PARA = 0.012     // RMS para "parou de falar" (histerese)
export const SEGURA_MS = 450         // segura o "falando" depois de cair abaixo do limiar

// Presença pelo relógio LOCAL de quem vê (o momento em que ESTE navegador viu
// a última mudança do documento), não pelo `vistoEm` escrito pelo outro.
export function vivos(participantes, vistoLocal: Map<uid, number>, agora) {
  return participantes.filter(p => agora - (vistoLocal.get(p.uid) ?? 0) < SUMIU_MS)
}
// Em cada par, só um chama: o de uid menor.
export function euChamo(meuUid, outroUid) { return meuUid < outroUid }
```

**Motor** (`MotorDeVoz`)
- `sessao` é um id aleatório por aba. Se a pessoa recarrega a página, a sessão muda e os outros sabem que precisam refazer a conexão com ela.
- `ligar(tratamento, dispositivo)`:
  - cria o `AudioContext` **de forma síncrona**, antes de qualquer `await`, porque é chamado dentro do clique em "Entrar na call";
  - pede o microfone;
  - liga o analisador local;
  - mede o volume a cada 100 ms.
- Para cada par vivo:
  - se `euChamo`, cria `RTCPeerConnection` (STUN `stun:stun.l.google.com:19302`, sem TURN), adiciona a faixa do microfone (depois do pedal de efeitos, ver item 3), cria a oferta e **espera 2,5 s (`ESPERA_ICE_MS`) a coleta de candidatos ICE**;
  - depois grava **um único** documento de oferta com o SDP completo;
  - o outro lado lê, responde do mesmo jeito (um documento de resposta) e cada um apaga o sinal que consumiu.
- **Sem trickle ICE:** em vez de um documento por candidato, vai tudo junto no SDP. Isso gasta menos escritas e é bem mais simples.
- A oferta expira em 15 s (`OFERTA_EXPIRA_MS`). Se não houver resposta, tenta de novo com espera crescente (backoff).
- Sinais com `sessaoPara` diferente da minha sessão atual são de uma aba antiga: apague e ignore.
- O áudio de cada par vira um `<audio autoplay>` dentro de uma `div` escondida no `body`. O volume de cada pessoa é ajustável localmente.
- **Quem está falando:** um `AnalyserNode` por voz recebida mais o local; `nivelRms` → `atualizarFala` com histerese. É **só local**, nada vai ao banco. A peça de quem fala ganha um brilho no mapa (`characterId` liga a voz à peça).

**Tratamento do microfone**
- `noiseSuppression`, `echoCancellation` e `autoGainControl` vêm **ligados por padrão**, com opção de desligar. Fica salvo no `localStorage`.
- Há escolha de microfone (`enumerateDevices`). Se o escolhido sumir, volta ao padrão.

**Provider**
- O `VozProvider` fica **acima das rotas** (no `App`). Assim a call **não cai** quando a pessoa troca de tela (ficha ↔ mapa).
- Ao sair: para a batida, apaga a própria presença, fecha as conexões e o `AudioContext`.

**Armadilhas já resolvidas**
- **AudioContext fora do clique:** o iPhone/Safari deixa o contexto `suspended` e ninguém ouve nada. Crie dentro do handler, antes de qualquer `await`, e chame `resume()`.
- **Os dois chamando ao mesmo tempo:** conexão "glare" e ninguém conecta. Resolvido com `euChamo`.
- **Presença pelo relógio de quem escreveu:** celulares com hora errada somem ou "nunca saem". Use o relógio local de quem observa.
- **Sem TURN:** em algumas redes (4G com CGNAT, redes corporativas) a conexão falha. Mostre o estado `falhou` para aquele par. Um TURN pago resolveria; ficou fora.
- **Aba antiga:** o par se reconecta à sessão nova; sinais da sessão velha são descartados.

### Item 2: controles do mestre na call

**Dados**

```
tables/{mesa}/vozMestre/estado
  { silenciados: string[], ambiente?: { id, intensidade } }   // ambiente é do item 4

tables/{mesa}/vozPrivado/{uidDoJogador}     conversa a sós (SECRETA)
  { uid, desde }

tables/{mesa}/vozPedidos/{uidDoJogador}     jogador pede conversa a sós
  { uid, nome, criadoEm }
```

**Regras**

```
match /vozMestre/{docId}    { allow read: if signedIn(); allow write: if isGM(tableId); }
match /vozPrivado/{uid}     { allow read: if signedIn() && (request.auth.uid == uid || isGM(tableId));
                              allow write: if isGM(tableId); }
match /vozPedidos/{uid}     { allow read: if signedIn() && (request.auth.uid == uid || isGM(tableId));
                              allow create, update: if signedIn() && request.auth.uid == uid && request.resource.data.uid == uid;
                              allow delete: if signedIn() && (request.auth.uid == uid || isGM(tableId)); }
```

**Mutar qualquer um**
- O mestre põe o uid em `silenciados`.
- O jogador silenciado tem o microfone desligado (a faixa vai com `enabled = false`).
- **Além disso, o navegador de todos os outros deixa de tocar a voz dele**: o `<audio>` daquele par fica mudo. Assim, um cliente modificado não fura o silêncio.
- A lista mora no documento do mestre, não na presença da pessoa. Por isso **sair e entrar de novo não escapa** do silêncio (`silenciadoPeloMestre(uid, silenciados)`).

**Conversa a sós (secreta)**
- O mestre cria `vozPrivado/{uid}`. Vale **uma por vez**: a de `desde` mais recente.
- Para os dois, a voz deixa de ser **enviada** aos outros. Não é volume zerado do outro lado: é `sender.replaceTrack(null)` nas conexões com os outros, então o áudio nem sai do aparelho.
- Os dois continuam ouvindo a mesa.
- Os outros jogadores não conseguem ler o documento, então **nem sabem que a conversa existe**.

```ts
export function privadoComQuem(meuUid, ehMestre, mestreUid, conversas: {uid, desde}[]) {
  if (ehMestre) {
    const atual = [...conversas].sort((a, b) => b.desde - a.desde)[0]
    return atual && atual.uid !== meuUid ? atual.uid : null
  }
  if (!mestreUid) return null
  return conversas.some(c => c.uid === meuUid) ? mestreUid : null
}
export function destinosDaMinhaVoz(meuUid, outros: string[], privadoCom: string | null) {
  if (privadoCom) return new Set(outros.filter(u => u === privadoCom))
  return new Set(outros.filter(u => u !== meuUid))
}
```

- O motor recebe `destinos` e, em cada par, faz `replaceTrack(faixa)` ou `replaceTrack(null)`.
- **Não renegocie a conexão** para isso: `replaceTrack` é instantâneo e não precisa de nova oferta.

**Pedido de conversa**
- O jogador aperta "Pedir conversa a sós", que cria `vozPedidos/{uid}`.
- O mestre vê o pedido (com destaque) e pode atender (cria `vozPrivado`, apaga o pedido) ou recusar (apaga o pedido).
- Só o próprio jogador e o mestre veem o pedido.

### Item 3: efeitos de voz do mestre

Só o mestre tem. Servem para dar voz a monstros e NPCs.

**Arquivos**
- `src/lib/efeitosDeVoz.ts`: tipos, limites, prontos, puro.
- `src/lib/cadeiaDeEfeitos.ts`: o "pedal" em Web Audio.

**Tipo**

```ts
export interface EfeitosDeVoz {
  ativo: boolean                                        // liga/desliga tudo sem perder os ajustes
  eco:       { ligado, tempo /*0.05–1.2 s*/, repeticoes /*0–0.85*/, volume /*0–1*/ }
  reverb:    { ligado, tamanho /*0.3–6 s*/, volume }
  sombria:   { ligado, tom /*-12..0 semitons*/, peso /*0–1: graves e abafado*/ }
  pequena:   { ligado, tom /*+2..+12*/ }                // corta graves; vence a sombria
  marionete: { ligado, zumbido /*15–140 Hz*/, estalos /*0–1*/ }
  meOuvir: boolean                                      // ouvir o próprio efeito (só com fone!)
}
```

- Padrões: eco 0,32 s / 0,35 / 0,35; reverb 2,2 s / 0,35; sombria −5 / 0,6; pequena +7; marionete 45 Hz / 0,6.
- Fica salvo no `localStorage` do mestre.
- Há **efeitos prontos** (`EFEITOS_PRONTOS`): botões que aplicam combinações. No Mesa Ninja são Caverna, Templo, Eco distante, Voz sombria, Bijuu, Criatura pequena e Marionete. **[ADAPTAR]** No Shadow Lords, troque Bijuu por algo do cenário.

**Pedal** (montado uma vez; ligar e desligar só mexe em ganhos, com rampas curtas para não estalar)

```
entrada ─┬─ direto ─────────────────────┐
         └─ tom (acima/abaixo) → EQ ────┤
                                        base ─┬─ direto ──────────────┐
                                              └─ anel (marionete) ────┤ corpo ─┬─ seco ───┐
                            estalos (seguem o volume da fala) ────────┘        ├─ eco ────┤ saída
                                                                               └─ reverb ─┘
```

- **Troca de tom:** método "Jungle" (Chris Wilson). Duas linhas de atraso moduladas por buffers em dente de serra que se cruzam com fade.
  - Atraso crescendo = tom abaixo; diminuindo = tom acima.
  - Constantes: `ATRASO 0.1`, `CRUZAMENTO 0.05`, `JANELA 0.1`.
  - Acrescenta uns 0,1 s de atraso, só quando ligado.
  - `razaoDoTom(semitons) = 2^(semitons/12)`.
- **Sombria:** além do tom, um `lowshelf` reforçando os graves e um `lowpass` abafando, ambos proporcionais ao `peso`.
- **Pequena:** um `highpass` corta os graves.
- **Marionete:** modulação em anel (um `GainNode` cujo ganho é controlado por um oscilador senoidal em `zumbido` Hz) mais um buffer de "estalos de madeira" em loop (`bufferDeEstalos`). O ganho dos estalos segue o volume da fala: só estala enquanto a pessoa fala.
- **Eco:** `DelayNode` com realimentação (`repeticoes`).
- **Reverb:** `ConvolverNode` com resposta ao impulso gerada (ruído branco estéreo decaindo com curva `(1 - t)^2.5`) e duração `tamanho`. Regerar é caro, então é feito com *debounce*.
- O pedal recebe **um nó qualquer**, não o microfone direto. Assim os testes ligam um oscilador e medem a saída.
- A saída vai para um `MediaStreamAudioDestinationNode`. A faixa dele é o que entra nas conexões WebRTC.
- **Sem nenhum efeito ligado, a voz sai crua:** a faixa original do microfone, sem passar pelo Web Audio. Isso evita latência e artefatos.

### Item 4: ambiente da cena na voz

- O mestre escolhe um ambiente para **a voz de todos**: `vozMestre/estado.ambiente = { id, intensidade 0..1 }`.

| Ambiente | Eco | Reverb |
|---|---|---|
| Caverna | 0,18 s, rep. 0,25, vol. 0,18 | 3,5 s, vol. 0,5 |
| Templo | desligado | 5 s, vol. 0,5 |
| Salão | desligado | 1,6 s, vol. 0,3 |
| Túnel | 0,11 s, rep. 0,45, vol. 0,3 | 1,2 s, vol. 0,25 |
| Vale | 0,7 s, rep. 0,35, vol. 0,3 | desligado |

- Cada navegador aplica o ambiente **na própria voz antes de enviar**, montando o pedal mesmo sem efeitos próprios.
- Eco e reverb próprios (do mestre), quando ligados, **mandam** sobre os do ambiente:

```ts
export function combinarComAmbiente(proprios, ambiente) {
  const amb = AMBIENTES.find(a => a.id === ambiente?.id)
  if (!amb) return proprios
  const forca = clamp(ambiente.intensidade ?? 1, 0, 1)
  const meus = proprios.ativo ? proprios : { ...EFEITOS_DESLIGADOS, meOuvir: proprios.meOuvir }
  const ecoProprio = meus.ativo && meus.eco.ligado
  const reverbProprio = meus.ativo && meus.reverb.ligado
  return { ...meus, ativo: true,
    eco: ecoProprio ? meus.eco : { ...amb.eco, volume: amb.eco.volume * forca, repeticoes: amb.eco.repeticoes * (0.5 + 0.5 * forca) },
    reverb: reverbProprio ? meus.reverb : { ...amb.reverb, volume: amb.reverb.volume * forca } }
}
```

- **[ADAPTAR]** No Shadow Lords, troque ou acrescente ambientes que combinem com o cenário: masmorra, catedral, floresta...

### Item 5: chat escondido

- **Dados:** `tables/{mesa}/chat/{msgId}` = `{ id, uid, nome, texto, em }`. O texto é cortado em 500 caracteres também no cliente.
- **Regra:**

```
match /chat/{msgId} {
  allow read: if signedIn();
  allow create: if signedIn() && request.resource.data.uid == request.auth.uid &&
    request.resource.data.texto is string && request.resource.data.texto.size() > 0 &&
    request.resource.data.texto.size() <= 500;
  allow delete: if signedIn() && (resource.data.uid == request.auth.uid || isGM(tableId));
}
```

- **Interface:**
  - fica **escondido** por padrão: um botão com ícone e um contador de mensagens novas abre uma gaveta;
  - "novas" = de outras pessoas e mais recentes (`em`) que o último horário lido, guardado no `localStorage` por mesa;
  - escuta só as últimas 80 mensagens (`orderBy('em','desc').limit(80)`) e inverte a ordem para mostrar;
  - campo com limite de 500 caracteres no `maxLength`.
- O mestre pode apagar qualquer mensagem; cada um apaga as suas.

---

## B. Mesa e tela de jogo (itens 6, 7, 8, 9, 10, 13 a 18)

### Item 7: peças ocultas em documento separado (fazer primeiro)

**Problema**
- Esconder a peça com um campo `hidden` dentro de `scene/current` não esconde nada: o jogador recebe o documento inteiro e pode ver no DevTools.

**Solução**

```
tables/{mesa}/scene/current   peças visíveis + dados da cena (todos leem)
tables/{mesa}/scene/ocultas   { tokens: SceneToken[] }  (só o mestre lê)
```

```
match /scene/{sceneId} {
  allow read: if signedIn() && (sceneId != 'ocultas' || isGM(tableId));
  allow write: if isGM(tableId);
  // se a mesa permite que jogadores movam peças:
  allow update: if signedIn() && sceneId == 'current' &&
    tableData(tableId).playersMoveTokens == true &&
    request.resource.data.diff(resource.data).affectedKeys().hasOnly(['tokens', 'updatedAt']);
}
```

**Na tela do mestre**
- Trabalhe com **uma lista só**, em que as peças ocultas têm `oculta: true`.
- `saveScene(tableId, cena)` separa as duas listas e grava tudo em **um `writeBatch`**: `current` sem as ocultas e `ocultas` só com elas.
- Guarde em memória a última lista de ocultas gravada (`ultimasOcultasGravadas`). Se não mudou, não regrave `ocultas`, para economizar escritas a cada arrasto.
- `listenSceneOcultas` lê `scene/ocultas` e marca cada peça com `oculta: true`. O mestre junta as duas (`juntarOcultas`).
- Hook de conveniência: `useCenaDosAlvos(tableId, comOcultas)`. Ele devolve a cena com as ocultas para o mestre e sem elas para o jogador.

**Interface**
- Botão "Ocultar/Revelar" no menu da peça.
- A peça oculta aparece semitransparente e com um ícone de olho cortado, **só para o mestre**.

**Armadilha**
- Ao revelar, a peça precisa sair de `ocultas` e entrar em `current` **no mesmo batch**. Senão, ela pisca ou some.

### Item 6: painel de peças

Painel lateral do mestre na tela de jogo.

- **Abas:** Jogadores, NPCs, Bestiário, Peças soltas e Na cena (o que já está no mapa).
- **Busca** por nome no topo, valendo para a aba atual.
- **Bandeja:**
  - a peça pode existir na cena sem estar no tabuleiro (`onBoard: false`);
  - a bandeja mostra essas peças, prontas para colocar;
  - "adicionar" põe na bandeja, em vez de largar num canto aleatório do mapa.
- **Colocar clicando:** escolha a peça no painel e clique no mapa. A peça vai para a casa clicada (`onBoard: true`), sem precisar arrastar. O cursor muda enquanto está "segurando" a peça; Esc cancela.
- **Localizar:** botão que centraliza o mapa e pisca a peça. Usa a lupa local do item 8 quando há zoom.
- Na aba **Na cena**, cada linha tem: ocultar/revelar, tirar do tabuleiro (volta para a bandeja), girar, remover e abrir a ficha.

### Item 8: lupa local (zoom só na tela de quem olha)

- **Arquivo:** `src/lib/cameraLocal.ts` (puro).

```ts
export interface CameraLocal { z: number; x: number; y: number }   // zoom e deslocamento em px
export const CAMERA_INICIAL = { z: 1, x: 0, y: 0 }
export const ZOOM_MAXIMO = 5
export function limitarCamera(c, palco: {w,h}, janela: {w,h}): CameraLocal  // não deixa sair do mapa
export function zoomNoPonto(c, novoZ, q: {x,y}): CameraLocal                // o ponto sob o dedo/mouse fica parado
export function zoomParaPreencher(palco, janela): number
export function camaraDaPinca(inicio, dedosIni: [p,p], dedosAgora: [p,p]): CameraLocal // pinça com dois dedos
```

- Aplicação: `transform: translate(x,y) scale(z)` num invólucro **por cima do palco**, com `transform-origin: 0 0`.
- Não muda nada no banco: cada um olha onde quer.
- Funciona com roda do mouse (com Ctrl ou sem, conforme preferir), botões +/− e pinça no celular.
- Botão "1:1" volta ao inicial.
- **Armadilha:** coordenadas de clique e arrasto no mapa precisam ser **convertidas** pela câmera (`(clienteX - x) / z`). Senão, colocar ou arrastar a peça com zoom erra a casa.

### Item 9: imagem na tela (o mestre mostra uma imagem para todos)

- **Dados:** `tables/{mesa}/scene/telao` = `{ src, legenda?, updatedAt }`. `src` é um link de imagem ou a própria imagem reduzida em `data:`. Cabe na regra de `scene/*`: todos leem, o mestre escreve.
- **Sem Firebase Storage:** a imagem vai como dataURL dentro do documento, com limite de **~750 KB** (`LIMITE_DA_IMAGEM = 750_000`). O documento do Firestore aceita até 1 MiB.
- **Redução progressiva** (`reduzirImagem(arquivo)`):
  - desenha num `<canvas>` e exporta JPEG, tentando em ordem `TENTATIVAS_DE_REDUCAO`, de `[1920, 0.86]` até `[640, 0.6]` (lado maior, qualidade);
  - fica a primeira que couber no limite.
- **Entrada:** escolher arquivo, colar (Ctrl+V) ou arrastar. Funções puras:
  - `lerTransferencia(dataTransfer)` aceita arquivo ou link;
  - `linkDeImagem(texto)`;
  - `linkDoHtml(html)` pega o `src` da `<img>` quando se arrasta uma imagem de outro site;
  - `linkDaLista(uri-list)`.
- **Na tela de todos:** sobreposição em tela cheia com a imagem; clique fora ou "Fechar" esconde **localmente**.
- O botão "Fechar para todos" do mestre **apaga o documento**.

### Item 10: marcação do mestre como "Mestre"

- Os pings ("olhem aqui"), as mensagens e os pedidos criados pelo mestre mostram **"Mestre"** e não o nome da conta ou de um personagem.
- Use `nomeNaSala(ehMestre, nomeDoPersonagem, nomeDigitado)`: com `ehMestre`, devolve `'Mestre'`.
- Isso vale também para a voz.
- Os pings têm a cor do mestre (dourado no Mesa Ninja).

### Item 13: combate em janela flutuante

- O painel de combate (iniciativa, ordem, "na vez", próximo/anterior, rodada, PV) sai da lateral fixa e vira **janela flutuante** sobre o mapa.
- A janela pode ser **arrastada**, **minimizada** para uma pílula e **fechada**.
- A posição fica salva no `localStorage`.
- Mostra a ordem com avatar, PV e condições. Destaca quem está na vez.
- Ao passar a vez, centraliza a peça (usando o item 8).
- Vale para o mestre; o jogador vê uma versão só de leitura, sem ocultos.

### Item 14: alvos só da cena no ar

Na lista de alvos ao usar uma habilidade, ataque ou "jutsu" no Mesa Ninja:

```ts
function alvosDaMesa(cena, ehMestre, fichas, cenaNoAr: boolean) {
  if (!cenaNoAr) return []                              // cena não revelada: nenhum alvo
  return cena.tokens.filter(t =>
    t.onBoard !== false &&                              // bandeja não conta
    (ehMestre || (!t.oculta && isRevealed(cena, t)))    // jogador: nem ocultas nem sob a névoa
  )
}
```

- Companheiros (invocações, pets) aparecem **sem "(de Fulano)"** para os jogadores. O mestre vê o dono.
- Use `motivoDaListaDeAlvos(...)` para mostrar **por que** a lista está vazia ou curta. Por exemplo: "A cena não está no ar"; "Há peças escondidas pela névoa".
- **[ADAPTAR]** Troque "jutsu" pela habilidade/magia equivalente do Shadow Lords.

### Item 15: pedidos em pop-up

- Componente `PedidosEmPopup`, só na tela do mestre. Escuta:
  - pedidos de rolagem pendentes (`rollRequests` com status pendente);
  - pedidos de uso de habilidade pendentes (`jutsuCasts` no Mesa Ninja);
  - contagem de outros pedidos (`requests`, `chakraGifts`), com um link para o painel deles.
- Com **pedido novo**, a janela **reabre sozinha**. "Novo" = id que não estava na lista anterior, guardado num `useRef`.
- Cada pedido tem "Aceitar" e "Negar". "Negar" abre um campo de motivo opcional, que o jogador recebe.
- Pode ser minimizado. Fica com um contador.
- **[ADAPTAR]** Use os nomes das coleções de pedidos do Shadow Lords.

### Item 16: ficha flutuante

- Componente `FichaFlutuante`: abre a ficha completa numa janela sobre o mapa, **sem sair da tela de jogo**.
- O mestre abre clicando na peça; o menu da peça tem o botão "Ficha".
- Prop `lugar` (classes de posição):
  - padrão `'bottom-16 left-3 top-[9.5rem] w-[28rem] max-w-[calc(100vw-1.5rem)]'`;
  - no controle do mestre (item 18), quase tela cheia.
- Tem botão de fechar e rolagem interna. A ficha dentro é a mesma da página de ficha, em modo compacto.

### Item 17: cenas com encontro próprio e "+ Nova cena"

**Conceito**
- A biblioteca de cenas (`sceneLibrary`) guarda retratos de cenas.
- Cada cena pode ter **o seu encontro**: as criaturas temporárias pertencem àquela cena.

**Dados extras no NPC/criatura**

```ts
encontro?: boolean           // ficha temporária de encontro (pasta "Encontros")
cenaId?: string              // de qual cena é (chaveDaCena(cena)); CENA_AVULSA se nenhuma
pecaGuardada?: SceneToken    // a peça, guardada enquanto a cena não está no mapa
```

**Trocar de cena** (`trocarDeCenaComEncontros`)
1. As peças de encontro da cena atual saem do mapa e são **guardadas** no NPC (`pecaGuardada`).
2. A cena nova é carregada.
3. As criaturas cujo `cenaId` é a cena nova voltam ao mapa com a peça guardada, na mesma posição e no mesmo estado (oculta ou não).

**Regras auxiliares**
- O **retrato da cena** salvo na biblioteca **não leva as peças de encontro**, porque elas moram nas fichas. Senão elas duplicariam ao voltar.
- O botão **"+ Nova cena"** cria uma cena vazia (mapa em branco, sem peças), com nome, e já a coloca no mapa.
- `encerrarBichosDoEncontro(tableId, ids)`: apaga a ficha temporária e tira a peça do mapa (de `current` e de `ocultas`).
- Hook `useFaxinaDosEncontros`, que roda só no mestre:

```ts
useEffect(() => {
  if (!isGM) return
  const mortos = npcs.filter(n => n.encontro && n.hp.current <= 0 && !emAndamento.current.has(n.id)).map(n => n.id)
  if (!mortos.length) return
  mortos.forEach(id => emAndamento.current.add(id))
  encerrarBichosDoEncontro(tableId, mortos).catch(() => mortos.forEach(id => emAndamento.current.delete(id)))
}, [tableId, isGM, npcs])
```

**Armadilha**
- A faxina precisa **esperar a lista de NPCs chegar** do banco. Se rodar com a lista vazia ou incompleta no primeiro render, pode apagar o que não devia.

### Item 18: controle do mestre (terceira tela: tablet ou celular)

- **Rota:** `/t/:code/controle`, dentro do `PortaoDoMestre`.
- Quem não é o mestre vê só "Esta tela é só do mestre" (`data-controle-negado`).
- **O link** aparece só para o mestre, como atalho no painel dele e na tela de jogo (`target="_blank"`).
- **Sem mapa.** É uma tela de botões grandes, com abas no topo:

| Aba | Conteúdo |
|---|---|
| Cena | Botões grandes: cena no ar (sim/não), dia/noite, luz e quem move as peças. Cartões de cada personagem/criatura da cena com avatar, PV, recurso (chakra no Mesa Ninja), condições e destaque de "na vez". Botões **Ficha** (abre a `FichaFlutuante` quase em tela cheia) e **Ocultar/Revelar**. Peças soltas e bandeja |
| Combate | O mesmo painel do combate flutuante, em tela cheia |
| Som | Os controles da mesa de som (trilha e efeitos) |
| Testes | O painel do item 20 |
| Dados | Rolagens do mestre |
| Cenas | A biblioteca de cenas (item 17) |
| Imagem | Mostrar e fechar a imagem na tela (item 9) |

- Grava com o mesmo `saveScene` da tela de jogo.
- "Adicionar peça" aqui põe na **bandeja** (`onBoard: false`). O mestre decide a posição depois, no computador.
- **Esta tela não toca som:** não monte o player. Senão a música toca duas vezes na mesma sala.
- Mostra o `PedidosEmPopup` (item 15).
- **CSS de tela de toque** (classe na raiz):

```css
.controle-grande button, .controle-grande input, .controle-grande select { min-height: 2.75rem; }
.controle-grande input[type=checkbox] { width: 1.25rem; height: 1.25rem; }
@media (min-width: 768px) { .controle-grande { zoom: 1.15; } }
```

- **Testes de aceite:**
  - tablet 820×1180;
  - celular 390 de largura **sem rolagem lateral**;
  - jogador barrado;
  - as 7 abas abrem.

---

## D. Item 20: "O mestre manda rolar" (busca e sabe-ou-não-sabe) [ADAPTAR ÀS REGRAS]

**Ideia**
- O mestre cria uma **chamada** para um jogador.
- O jogador só vê "Rolar".
- **Quem resolve é o aparelho do mestre.** Assim os segredos (CD, prêmios, informação) nunca chegam ao navegador do jogador antes do resultado.

**Tipos**
- `busca`: procurar algo. A margem de sucesso define a faixa, e a faixa sorteia itens e dinheiro.
- `saber`: o personagem sabe ou não sabe uma informação. Se souber, recebe o texto.

**Dados**

```
tables/{mesa}/chamadas/{id}          o que o jogador pode ver
  { tipo, ownerUid, characterId, titulo, nivel, status, pedidaEm?, rolagem?, faixa?, itens?, ryo?, textoRevelado?, destinos? }
tables/{mesa}/chamadasMestre/{id}    segredos (só o mestre)
  { cd, especiais[], informacao, textoSim, textoNao, pericias[] }
```

**Regras**

```
match /chamadas/{chamadaId} {
  allow read: if signedIn() && (isGM(tableId) || resource.data.ownerUid == request.auth.uid);
  allow create, delete: if isGM(tableId);
  allow update: if isGM(tableId) || (
    signedIn() && resource.data.ownerUid == request.auth.uid
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'pedidaEm', 'destinos'])
    && (
      (resource.data.status == 'aguardando' && request.resource.data.status == 'rolando')
      || (resource.data.tipo == 'busca' && resource.data.status == 'resolvida' && request.resource.data.status == 'distribuindo')
    )
  );
}
match /chamadasMestre/{chamadaId} { allow read, write: if isGM(tableId); }
```

**Fluxo de status**

```
aguardando ──(jogador aperta Rolar)──▶ rolando ──(aparelho do mestre rola e resolve)──▶ resolvida
resolvida ──(busca: jogador diz com quem fica cada item)──▶ distribuindo ──(mestre entrega)──▶ concluida
qualquer ──(mestre)──▶ cancelada
```

**Componentes**
- `PainelDeTestes` (mestre): cria a chamada. Escolhe jogador, tipo, nível, CD (sugerida) e segredos.
- `ChamadasDoJogador` (jogador): mostra o botão Rolar, o resultado e, na busca, a escolha de destino de cada item.
- `ResolvedorDeChamadas` (montado **só no aparelho do mestre**, sem interface):
  - escuta chamadas com status `rolando`;
  - lê o segredo, rola, calcula e grava o resultado;
  - na `distribuindo`, entrega os itens nas fichas.

**Cálculo do Mesa Ninja** (`src/lib/chamadas.ts`; **os números são da casa, troque-os pelos do Shadow Lords**)

*Busca*
- Faixa pela margem (total − CD): `≤ −6` falha; `< 0` pouco; `< 5` sucesso; `< 10` bom; senão ótimo.
- 20 natural sobe uma faixa (mínimo "sucesso"). 1 natural é sempre falha.
- Quantidade de itens por faixa: falha 0, pouco 1, sucesso 1–2, bom 2, ótimo 2–3.
- Patamares de valor dos itens:
  - banal ≤ 10, comum ≤ 50, bom ≤ 300, raro ≤ 1000;
  - nível simples sorteia entre [banal, comum]; média acrescenta bom; avançada acrescenta raro;
  - os pesos de sorteio estão em `PESOS`.
- Dinheiro: d6 por faixa (`DADOS_DE_RYO`: 0/1/2/3/5) × multiplicador do nível (`RYO_DO_NIVEL`: 1/5/20).
- Os itens **especiais** do mestre (segredo) entram na faixa sucesso ou melhor.
- A **informação** entra com chance por nível (`CHANCE_DA_INFORMACAO`).
- CD sugerida: 10, 13 ou 16 (simples, média, avançada).

*Sabe ou não sabe*
- Sem perícias marcadas: 50/50 (d20 ≥ 11).
- Com perícias: CD sugerida 12; modificador = melhor atributo ligado + proficiência se tiver alguma.
  - tem **todas** as perícias pedidas → vantagem;
  - tem **parte** → rolagem normal;
  - **nenhuma** → desvantagem.
- 20 sempre sabe; 1 nunca sabe.
- O jogador recebe `textoSim` ou `textoNao`.

*Destino dos itens*
- O jogador escolhe com quem fica cada item, **entre as fichas que estão na tela** (`fichasNaTela`).
- O mestre valida com `destinoValido` antes de entregar.

**[ADAPTAR]**
- Rolagem base (d20? pool de dados?), atributos e perícias, CDs, catálogo de itens e moeda do Shadow Lords.
- Mantenha **a estrutura** (status, separação dos segredos, resolvedor no mestre). Pergunte os números ao mestre.

---

## F. Criaturas e encontros (itens 22, 23, 24) [ADAPTAR ÀS REGRAS]

### Item 22: criação rápida de criatura

**Ideia**
- Gerar uma ficha completa de criatura em um clique, a partir de: família ou espécie, rank e tipo.
- Fica no bestiário (**"Criação rápida"**).

**Tabela por rank** (`src/lib/criaturaRapida.ts`)

```ts
interface LinhaDeRank {
  rank: 'D'|'C'|'B'|'A'|'S'   // Soldado, Protetor, Guardião, Nobre, Campeão
  nivel: number
  tamanho: 'pequeno'|'medio'|'grande'|...
  atributos: Record<Atributo, number>
  caracteristica: string        // traço ganho NESTE rank (acumula com os anteriores)
  jutsus: Partial<Record<RankDeJutsu, number>>   // quantas habilidades sorteadas por rank
  deslocamento: number
}
```

**Cálculos do Mesa Ninja**
- PV e recurso (chakra) = **média** de N dados, com N = [2, 4, 6, 8, 10] pelo rank.
- CA = 6 + bônus de tamanho + mod. DES + proficiência (do nível).
- As características se **acumulam** até o rank: rank B tem as de D, C e B.
- As habilidades são **sorteadas** do catálogo por filtro (rank, afinidade da família).
- Nome automático: "Lobo (C)"; num bando, "Lobo 2 (C)"; o alfa vira "Lobo alfa (B)".

**[ADAPTAR]**
- Ranks, atributos, fórmulas de PV/defesa, recurso (chakra → mana/energia/etc.) e catálogo de habilidades do Shadow Lords.
- **Peça ao mestre a tabela por rank.**

### Item 23: sorteio de encontros

**Ideia**
- O mestre escolhe a **região** e aperta "Sortear".
- Sai o encontro (ou nada); com um clique, os bichos vão para o mapa.

**Dados puros** (`src/lib/encontros.ts`)
- `REGIOES`: 10 no Mesa Ninja.
- `FAUNA_DAS_REGIOES[regiao] = [{ familiaId, especie, peso, bando: [min, max] }]`.
- Chance padrão de encontro: 50% (ajustável).

**Regras do sorteio**
- `rankDoGrupo(nivelMedio)`: nível ≥ 10 → S; ≥ 8 → A; ≥ 6 → B; ≥ 4 → C; senão D. O mestre ajusta ± um rank.
- `bandoNoRank`: quanto mais forte o rank, menor o bando. Fatores sobre o tamanho do bando: D 1; C 0,75; B 0,5; A ⅓; S sempre 1 (sozinho).
- `ranksDoBando`: com 3 ou mais, 35% de chance de um **alfa** um rank acima; cada um tem 30% de chance de ser um rank abaixo.

**Ao mandar para o mapa** (`porEncontroNoMapa`)
- Gera as fichas pelo item 22.
- Cria NPCs temporários com:

```ts
{ ...ficha, visible: false, folder: 'Encontros', encontro: true, cenaId: chaveDaCena(cenaAtual) }
```

- Põe as peças **ocultas** (item 7) **perto do grupo**: casas livres ao redor das peças dos jogadores, respeitando o tamanho da criatura (`quadradosDoTamanho`).
- O mestre revela quando quiser.
- A ficha temporária some sozinha a 0 PV (faxina do item 17) ou ao "Dispensar encontro".

**[ADAPTAR]**
- Regiões e fauna do mundo do Shadow Lords, pesos, tamanhos de bando e a fórmula de rank pelo nível do grupo.

### Item 24: ficha jogável da criatura

**Ideia**
- A criatura gerada (ou do bestiário) abre uma **ficha que o mestre usa em jogo**:
  - PV e recurso com botões de −/+ e campo de dano;
  - ataques e habilidades com botão de rolar (acerto e dano);
  - resistências;
  - condições;
  - características.
- Tudo grava na ficha do NPC.

**Funções puras** (`src/lib/fichaDaCriatura.ts`)
- `lerCriatura(npc)`: normaliza os campos.
- `modificadorDa(valor)`: no Mesa Ninja, `floor((v − 10) / 2)`.
- `proficienciaDa(nivel)`.
- `bonusDeResistencia(criatura, atributo)`.

**Detalhes**
- As rolagens vão para o histórico de dados da mesa como "Mestre" (item 10), com opção de rolagem **secreta**.
- É a mesma ficha que abre na `FichaFlutuante` (item 16) ao clicar na peça.

**[ADAPTAR — o mestre pediu explicitamente]**
- Este item **precisa ser adaptado às regras da casa do Shadow Lords**: fórmula de modificador, proficiência, resistências, ações, recurso e condições.
- Use a ficha de criatura que já existe lá como base e acrescente os controles jogáveis.

---

## Checklist de testes (por item)

- [ ] **33:** mestre novo cria mesa → entra → as regras liberam a escrita sem recarregar. Jogador não consegue gravar em `scene/*`.
- [ ] **34:** depois de um deploy, recarregar uma vez já traz a versão nova. A ficha no celular (390px) tem a barra de abas embaixo e nada fica escondido atrás dela.
- [ ] **1:** dois navegadores (um anônimo) se ouvem. Fechar uma aba faz a pessoa sumir em até ~65 s. Recarregar reconecta. iPhone ouve (AudioContext no clique).
- [ ] **2:**
  - silenciado não é ouvido, mesmo saindo e entrando;
  - na conversa a sós, um terceiro **não ouve** e **não consegue ler** `vozPrivado`;
  - o pedido aparece só para o mestre.
- [ ] **3 e 4:**
  - cada efeito muda a voz;
  - sem efeito, a voz sai crua;
  - ambiente aplicado à voz de todos;
  - eco próprio do mestre vence o do ambiente.
- [ ] **5:** mensagem com mais de 500 caracteres é recusada pela regra. O contador de novas funciona.
- [ ] **7:** jogador não lê `scene/ocultas` (testar com o SDK no console). Revelar e ocultar não faz a peça piscar.
- [ ] **6, 8 e 9:**
  - colocar clicando acerta a casa **com zoom**;
  - a pinça funciona no celular;
  - imagem grande é reduzida para menos de 750 KB;
  - "Fechar para todos" apaga.
- [ ] **14:** com a cena fora do ar, nenhum alvo. O jogador não vê ocultos nem peças sob névoa.
- [ ] **15, 16 e 13:** pedido novo reabre o pop-up. Ficha e combate flutuantes arrastam e fecham.
- [ ] **17:** trocar de cena guarda e devolve as criaturas no lugar. O retrato da cena não duplica as criaturas. Criatura a 0 PV some.
- [ ] **18:**
  - tablet 820×1180 e celular 390 sem rolagem lateral;
  - jogador barrado;
  - 7 abas;
  - não toca som.
- [ ] **20:** o jogador nunca recebe a CD nem os segredos (conferir no DevTools). Fluxo completo de busca com distribuição.
- [ ] **22, 23 e 24:** gerar criatura de cada rank. Sortear em cada região. O bando aparece oculto perto do grupo. A ficha jogável rola e grava PV.

---

## Segurança

- Nunca commite chaves de conta de serviço, `.env` de produção nem segredos.
- Toda informação que o jogador não pode ver precisa estar em **documento que a regra do Firestore não deixa ele ler**. Esconder na interface não basta.
- Exemplos deste documento: `scene/ocultas`, `chamadasMestre`, `vozPrivado` e `vozPedidos`.
