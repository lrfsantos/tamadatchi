# RELATÓRIO — FASE 0 (estabilização)

Branch: `fix/fase-0` (sem merge na `main`). Escopo respeitado: nenhuma funcionalidade
nova, arte nova ou tempo real na masmorra. Cada problema foi confirmado no código
antes de corrigir; o item 6 não se confirmou (detalhe abaixo) e não foi alterado.

## O que mudou, item a item

### 1. Treino repetido — confirmado e corrigido
`hitTrain` aplicava ganho/custo/XP a cada clique e o `setTimeout(closeTrain, 1300)`
fechava qualquer modal aberto. Agora cada abertura cria uma sessão
(`createTrainSession`/`resolveTrain` em `js/rules.js`): só o primeiro clique resolve,
os seguintes retornam `null`; o botão "Parar!" é desabilitado após resolver; e o
fechamento agendado só fecha se o id da sessão ainda for o atual
(`closeTrain(sessionId)`), então não fecha um treino novo. Cancelar invalida a sessão.

### 2. Baús infinitos — confirmado e corrigido
"Gerar outro andar", sair e entrar, ou recarregar recriava o andar com baús novos.
Agora o estado do andar (mapa, baús abertos, inimigos vencidos, posição) é salvo em
`S.dungeonRun` (dentro do mesmo save `umbra-pals-save-v1`) a cada `save()` e restaurado
ao entrar/recarregar, até cruzar o portal. O botão vira "Continuar o andar N" /
"Andar N em andamento" (desabilitado) em vez de "Gerar outro andar". Derrota e fuga
também preservam o andar.

### 3. Portal repetindo bônus — confirmado e corrigido
Com energia < 10 ou HP ≤ 5, `enterDungeon` retornava cedo, o andar antigo ficava
aberto e pisar de novo no portal repetia o bônus e pulava andares. Agora
`claimPortal` marca `portalClaimed` no andar e devolve o bônus uma única vez
(inclusive após salvar/recarregar); o andar sobe uma vez só. Se não puder descer,
o portal fica inerte e o botão vira "Descer ao andar N" para tentar de novo depois
de descansar/usar poção, sem bônus novo.

### 4. Descansar grátis e ilimitado — confirmado e corrigido
Virou sono com duração real: `SLEEP_DURATION_MS = 10 minutos` em `js/data.js`.
Recuperação gradual e proporcional (+55 de energia, +50% do HP máximo, −10 de fome
ao longo do sono), aplicada pela mesma função de tempo do item 5. Dormindo, treino,
brincadeira e masmorra (entrar e mover) são bloqueados; os botões de brincar/treinar
ficam desabilitados e o botão vira "Acordar (N min)". Acordar antes mantém a
recuperação proporcional; o sono completo acorda sozinho, inclusive com o jogo fechado.

### 5. Tempo com o jogo fechado — confirmado e corrigido
O save agora guarda `lastSeenAt`; ao carregar, `applyElapsed` aplica o decaimento do
tempo fora, com teto de 12 horas (`MAX_ELAPSED_MS` em `js/data.js`), sem matar
(HP não cai; necessidades param em 0) e relógio atrasado contando zero sem voltar o
marcador. A mesma função roda com o jogo aberto (1× por segundo no laço de animação),
substituindo o decaimento antigo. Save antigo sem `lastSeenAt` começa a contar da
primeira abertura, sem punição retroativa.

### 6. Frase do Modo História — NÃO confirmado, nada alterado
Na cópia local (e no `index.html` atual), o parágrafo já está completo e fechado:
"…seu progresso já vale para quando a história abrir.</p>". Não há frase terminando
em "para quando" sem fechamento, então nenhuma alteração foi feita neste item.

## Organização
- Regras puras movidas para `js/rules.js` (sem DOM): treino, recompensas
  (`chestCoins`), portal, serialização do andar, gate de entrada, sono e
  decaimento/tempo. `js/app.js` só liga essas regras à interface.
- Testes dos itens 1 a 5 em `tests/fase0.mjs`; `tests/smoke.mjs` intacto.
- Sem build e sem dependências. Saves `umbra-pals-save-v1` continuam funcionando
  (campos novos `sleep`, `lastSeenAt`, `dungeonRun` ganham padrão na leitura).
- `js/rules.js` adicionado ao `sw.js` e `CACHE` subiu para `umbra-pals-v3`.
- Estrutura atualizada no `README.md`.

## Saída dos testes (executado)
```
$ node tests/fase0.mjs
1 treino OK
2 andar salvo OK
3 portal OK
4 sono OK
5 tempo fechado OK
fase0 OK — itens 1 a 5

$ node tests/smoke.mjs
smoke OK — dados e 200 masmorras conectadas
```
Também executado: `node --check` em `js/app.js`, `js/rules.js` e `js/data.js` (sem
erros); servidor local respondendo 200 para `index.html`, `style.css`,
`manifest.webmanifest`, `sw.js`, `icon.svg` e todos os JS (incl. `js/rules.js`);
conferência automática de que os IDs usados no JS existem no HTML.

## Auditoria

### O que não foi testado no navegador
- Clique a clique real (treino, sono, portal, retomar andar) em navegador ou no
  Motorola — esta sessão não tem navegador ao vivo. A lógica está coberta pelos
  testes em Node e pela conferência de IDs/arquivos servidos, mas o comportamento
  visual (botão "Acordar", contagem de minutos, modal) precisa do teste do dono.
- Service worker/PWA com o cache novo (`umbra-pals-v3`) em aparelho real.
- Sono de 10 minutos de ponta a ponta em tempo real (testado com relógio simulado).

### Decisões tomadas sozinho
- Mantidos os valores sugeridos: sono de 10 minutos e teto de 12 horas.
- Recuperação do sono preserva os números antigos (+55 energia, +50% HP, −10 fome),
  agora proporcionais; durante o sono, fome só cai pelo custo do sono, sem o
  decaimento normal por cima. Felicidade e limpeza decaem normalmente dormindo.
- Retomar um andar já aberto não exige o gate de HP/energia (é o mesmo andar, não
  um novo); o gate vale para andar novo e para descer pelo portal. Dormindo,
  porém, entrar e mover na masmorra são bloqueados.
- Alimentar, banho e limpar continuam permitidos durante o sono (o pedido só
  bloqueava treino, brincadeira e masmorra).
- Chance de cocô no decaimento virou probabilidade composta pelo tempo
  (`1 - 0,95^minutos`), para a mesma função servir em intervalos de 1 segundo e
  de 12 horas sem mudar muito o ritmo antigo.
- Botão da masmorra renomeado conforme o estado ("Continuar o andar N",
  "Descer ao andar N") em vez de manter "Gerar outro andar".

### Riscos
- Save cresce com o andar salvo (mapa 21×15 + entidades): poucos KB, sem risco
  prático de estourar o `localStorage`.
- Se o jogador fechar o jogo no meio de uma batalha, volta ao andar salvo com o
  inimigo vivo (a batalha não é salva) — comportamento aceitável, não pior que antes.
- Relógio adiantado manualmente pelo jogador ainda rende decaimento até o teto de
  12h (e sono completo); sem servidor, não há como impedir — impacto limitado ao
  próprio save.
- `applyElapsed` roda a cada segundo e salva/renderiza: custo pequeno, mas vale
  observar bateria em aparelho fraco no teste real.
