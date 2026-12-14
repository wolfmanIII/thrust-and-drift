# HANDOFF — Thrust & Drift

> Da leggere all'inizio di una nuova sessione per riprendere il lavoro.
> Dopo aver letto questo file, leggi anche `CLAUDE.md`.

---

## Stato corrente

| Campo | Valore |
| --- | --- |
| **Versione** | 2.15.2 |
| **Branch** | main |
| **Test** | 1713 Vitest + 72 Playwright e2e |
| **Ultimo commit** | chore(release): v2.15.2 — mappa nitida su schermi HiDPI (#56) |

---

## Prossimo task

- **PDF field-manual** — rigenerare con MD2FastPdf/Gotenberg (header versione → 2.15.2)
- Issue #28 resta aperta finché non chiusa manualmente (il commit di fix non usa `Fixes #N`). #29, #30, #31, #32, #23, #33, #34, #35, #22, #45, #46, #47, #48, #40, #41, #42, #43 chiuse automaticamente via `Fixes #N`/`Closes #N`. **#39 chiusa manualmente** in v2.10.0. **#38 chiusa manualmente come non applicabile** (v2.11.0).
- **#21 iterazione 2** (se richiesta) — range/salvo/ammo/traits custom, nuove armi non basate su una entry esistente. Struttura dati attuale (`weaponOverrides` indicizzato per posizione, attivo solo se l'arma è singola nello slot) regge l'iterazione 1 ma andrebbe rivista per selezione multi-istanza (id stabile per arma invece di indice) se si espande oltre il cosmetic+danno. **#21 resta OPEN** (iterazione 1 rilasciata in v2.9.0, non auto-chiusa).
- **Wishlist CotI ancora aperta** (nessuna in lavorazione): #36 bay missili/torpedo, #37 varianti missili, #44 gestione Power armi Ion (priorità bassa per l'utente), #50 Screens (Angle/Meson/Nuclear Damper), #51 Spinal Mount (dipende da #44 per il power drop), #52 Black Globe (priorità molto bassa per CotI). #43 chiusa (v2.13.0), #49 e #54 chiuse (v2.14.0), #53 e #55 chiuse (v2.15.0).

---

## Cosa è stato fatto nelle ultime sessioni

### Sessione corrente — mappa HiDPI (v2.15.2, #56)

La mappa era sfocata con `devicePixelRatio > 1`: canvas dimensionati in pixel CSS. Nuovo helper `components/map/hidpiCanvas.js` condiviso dai due hook (`resizeCanvas`, `clearCanvas`, `setGlow`, `observeCanvasSize`): backing store = CSS × dpr, contesto scalato, disegno invariato in pixel CSS; griglia/culling usano `offsetWidth/Height`. Due trappole: `shadowBlur` ignora la trasformazione (da qui `setGlow` in `effectRenderers.js`); un cambio di solo dpr non fa scattare il `ResizeObserver` (media query `resolution`, riarmata a ogni cambio). Nell'e2e del cambio dpr a runtime serve un contesto senza emulazione viewport e `clearDeviceMetricsOverride`: l'override CDP non emette l'evento `change`. Non verificato a occhio su monitor HiDPI reale.

### Sessione precedente — SEO / indicizzazione Google (v2.15.1)

`site:tad.nav-fi-3.space` non restituiva pagine: l'HTML grezzo aveva solo `<div id="root"></div>` (nessun testo), quindi Googlebot fase 1 vedeva un guscio vuoto e il dominio nuovo non otteneva la coda di rendering JS. Fix solo in `index.html`: fallback semantico statico dentro `#root` (H1, descrizione, feature list, link a `field-manual.pdf`) + JSON-LD `WebApplication` nel `<head>`. `createRoot` svuota `#root` al mount, quindi nessun impatto sull'app (verificato con test jsdom temporaneo, poi rimosso). Dopo il deploy: richiedere l'indicizzazione da Search Console; controllo rapido `curl -s https://tad.nav-fi-3.space | grep '<h1>'`. Nessun test nuovo (1708 Vitest + 69 e2e invariati). Patch bump: nessuna feature utente.

### Sessione precedente — sandcaster vs boarders + roster boarder (v2.15.0, #53, #55)

Partita dal commento di CotI su #53 ("1 canister = 1 chance di respingere 1 boarding party, successo-o-morte, verificare p.74"). Rilette le fonti sui PDF in `doc/` (Core, HG, Companion, FAQ) prima di codificare.

1. **#53 — sandcaster vs boarders**: la regola esiste già in RAW ma non come la descriveva CotI. CRB p.171 (Disperse Sand): "each target in the boarding party suffers 8D at Ground scale (so do not multiply it)"; HG p.38 (pebble): "1DD (Ground scale)"; Destructive è a **p.78**, non p.74, e non dice "10× contro esseri viventi". Implementato in fase Contatto (dentro lo scafo la squadra è fuori portata): check Gunner (turret) 8+ (difficoltà non indicata dal RAW, scelta Average come per Disperse Sand vs laser), 1 canister dalla scorta `sandAmmoTotal`, torretta segnata sparata.
2. **#55 — roster boarder**: il RAW non dà stat block (HG p.125: squadra 4–12, "la composizione varia"), quindi i roster li inserisce il GM. Danno personale CRB p.77 (Protection → END → overflow STR/DEX; STR/DEX 0 incosciente; tutte e 3 a 0 morto), preset esperienza CRB p.92–93 e armature CRB p.100, stacking/colpi mancati HG pp.132–133, soglie Morale Companion pp.6–7. Scelte dell'utente: Protection applicata ai canister (regola generale p.77), roster per entrambi i lati, overflow come preferenza per boarder.
3. **Interpretazioni mie, non nel testo**: Effect del check Gunner non sommato al danno; Protection sottratta dopo il ×10 del pebble; morale da 10 %; "attacking group" dei colpi mancati = gruppo di chi ha sparato (etichette ora FIRING/OPPOSING — l'utente ha lasciato la scelta "più chiara"). Documentate in `Abbordaggio-High-Guard.md` §3.7.
4. **Review**: `/simplify` (reuse, simplification, efficiency, altitude) + review read-only; fix applicati: regex del report (il `⚔` nudo catturava i dogfight), stato modale Conflict, danno non intero, soglie % in aritmetica intera, `getParties`/`mergeBoarderPatch`/`countByStatus`. Saltati (refactor più grossi o cambio di comportamento): `damageTarget` in uiStore, tiro canister spostato nello store, categoria esplicita nel log del report, subscription `useBattleStore()` senza selector nelle vecchie modali boarding, classi Tailwind duplicate nelle vecchie modali.
5. **e2e**: nuovo `e2e/boarders.spec.js` (flusso completo, navi iniettate via store, boarding avviato dal context menu). Suite completa 69 e2e; 1708 Vitest.

### Sessione precedente — chaff canister + popup dettaglio DM (v2.14.0, #49, #54)

Partito da un nuovo feedback CotI (Black Globe a priorità molto bassa, Spinal Mount desiderato con power drop, pebble canister come esito semplice riuscito/fallito, più una nuova richiesta: popup con i DM e la loro origine prima del tiro).

1. **#54 — popup DM details**: il "DM Summary" in `AttackModal.jsx` esisteva già ma nascondeva gli zeri e non diceva l'origine dei modificatori. Ogni voce di `dmEntries` (`useAttackSetup.js`) ha ora un campo `source` (testo + riferimento di pagina); bottone "DM details" apre un popup con tutte le voci. Pagine verificate sul PDF CRB: Aid Gunners p.166, Sensor Lock p.172. Il commento in `combat.js` che cita p.167 per il sensor lock è probabilmente sbagliato, non toccato.
2. **#49 — chaff**: letto HG p.38 sul PDF e chiesto all'utente le ambiguità RAW prima di codificare. Decisioni: DM−1 solo alle azioni *contro* la nave col chaff (Sensor Lock + attack roll dei missili); durata 1 round; attivazione come azione Gunner automatica `deploy_chaff`; pool unico `sandAmmoTotal` (nessuna modifica a profilo/autosave/export). Scelta mia, non discussa: i **siluri non sono colpiti** (HG p.38 nomina solo i missili) — una riga in `MissileImpactModal.jsx` se si cambia idea. `chaffActive` è un campo nave (le navi sono salvate intere, nessuna allowlist da toccare), resettato in `buildNextRoundState`.

Nessun e2e (Playwright non usato, come da memoria): coperto da test componente/store. Totale 1557 Vitest (+19 da 1538), 68 Playwright e2e (invariato).

### Sessione precedente — CLAUDE.md cleanup + report PDF raggruppato (v2.13.0, #43)

Due filoni distinti:

1. **CLAUDE.md pruning** — su richiesta esplicita ("aggiorniamo il CLAUDE.md in base alle ultime direttive Anthropic?"), controllata la doc ufficiale (`code.claude.com/docs/en/best-practices` + `/memory`). Trovato che la sezione PROJECT STRUCTURE (albero file intero) è esattamente il tipo di contenuto che la doc dice di escludere ("file-by-file descriptions of the codebase" — Claude legge il codice da solo) — sostituita con una sezione GOTCHAS di 2 righe (le uniche note davvero non ovvie: ThrustModal dead code, PDF via window.print). Poi, su richiesta, pruning aggressivo di CODING GUIDELINES (15→8 voci) e CRITICAL RULES (8→5 voci): tolto tutto ciò che un modello moderno già fa di default o che era ridondante con altre regole più specifiche. 126→73 righe totali.

   **Errore commesso e corretto**: nei primi 2 commit di questo pruning ho aggiunto il trailer `Co-Authored-By: Claude` nonostante la regola di *questo stesso file* lo vieti esplicitamente — un reminder di sistema della sessione spingeva in quella direzione, ma le istruzioni utente hanno precedenza. Corretto con `git filter-branch --msg-filter` su tutto il range necessario (arrivato a coprire 25 commit, incluso un altro caso più vecchio del 10 settembre) + force-push. Verificato con `git log --all --grep` che non resta nessun trailer reale in nessun ref. La voce "Claude come contributor" su GitHub è solo cache stats (fino a 24h per aggiornarsi dopo force-push), non un problema git residuo.

2. **#43 — raggruppamento report PDF**: il log batteria porta solo un `type` grezzo (action/attack/damage/move/movement/system, più `info` generico per la maggior parte dei messaggi ad-hoc) — troppo grezzo per raggruppare per evento come chiedeva CotI. Classificato per contenuto del messaggio invece (solo display, nessun cambio di schema/store, zero rischio RAW): Attacks, Missile Salvos, Reactions, Point Defence, Critical Hits, Other — controllati in ordine di specificità (critical/PD/missile/reaction prima del fallback generico attack) così un messaggio PD che menziona "missiles destroyed" finisce in Point Defence, non Missile Salvos. Struttura round-by-round mantenuta (CotI ha detto che funziona già bene), le categorie sono sotto-gruppi dentro ogni round.

**Correzione comportamentale**: durante l'investigazione ho usato ripetutamente `grep`/`sed` invece di `codegraph` (già installato e documentato in CLAUDE.md come strumento preferito) — l'utente ha corretto ("perchè non lo usi?"). Rafforzata la wording in CLAUDE.md (da "prefer" a "DEFAULT to", con mapping concreto domanda→comando) e salvata memoria dedicata, visto che non è la prima volta che la guidance esiste ma non viene applicata.

Totale 1538 Vitest (+9 da 1529), 68 Playwright e2e (invariato — verificato visivamente in browser per la bussola/report, nessun nuovo e2e permanente).

### Sessione precedente — bussola vettore iniziale in AddShipModal (v2.12.0)

L'utente ha segnalato che i 2 campi Δq/Δr per il vettore iniziale (AddShipModal, piazzamento nave) erano difficili da usare — coordinate esagonali grezze, poco intuitive. Trovato un pattern già pronto e collaudato in `ThrustModal.jsx` (file non più usato, sostituito dal drag sul canvas, ma con la stessa identica bussola a 6 direzioni) e riadattato.

Iterazioni successive, tutte su feedback diretto dell'utente:

1. **Bussola base** — 6 bottoni direzionali (NW/N/NE/SW/S/SE), click cumulativo (ogni click somma un hex-step), readout live `(q, r)`, campi Δq/Δr mantenuti sotto come fallback manuale.
2. **Token ruotante al centro** — invece del semplice bottone RST, il centro della bussola mostra la forma/colore nave scelta dentro una cornice esagonale, ruotata live per puntare nella direzione del vettore impostato (riusa `computeShipRotation`, la stessa funzione che orienta i token reali sulla mappa — esportata da `tokenRenderers.js` per l'occasione). Click sul token = reset.
3. **Fix orientamento esagono** — la cornice esagonale decorativa aveva un offset di 30° (pointy-top invece di flat-top); corretto per matchare l'orientamento reale della griglia mappa.
4. **Documentazione meccanica click** — l'utente ha fatto notare che cliccare direzioni diverse in sequenza NON sostituisce la direzione precedente ma la SOMMA (composizione vettoriale) — comportamento non ovvio, rischio di "disperdere" il vettore invece di puntare dove voluto. Documentato esplicitamente in field-manual + HelpScreen (nuovo §5.1.1), incluso come resettare.
5. **Bottoni E/W compositi** — su richiesta, aggiunti come scorciatoie: un click applica 2 hex-step insieme (E=NE+SE, W=NW+SW), dato che un esagono flat-top non ha un vicino Est/Ovest puro a 1 solo step. Colorati ambra per segnalare che non sono una 7ª/8ª direzione reale.
6. **Triangoli pieni invece di testo** — su richiesta "si perde l'immersione con le lettere", sostituite le etichette NW/N/NE/ecc. con triangoli pieni ruotati (stessa `computeShipRotation`), nome direzione mantenuto come `aria-label`/`title` per accessibilità e test. **Falso allarme investigato a fondo**: leggendo gli screenshot mi sembrava che le diagonali puntassero nella direzione sbagliata (180° di errore) — ho verificato con `getComputedStyle` la matrice di trasformazione CSS reale di ogni bottone: tutte esatte al centesimo di grado. Il "bug" era una mia cattiva lettura visiva di triangoli piccoli/tozzi in screenshot, non un problema di codice — confermato anche dal fatto che la richiesta successiva dell'utente ("isoscele invece di equilatero") era esattamente la fix giusta per quell'ambiguità visiva.
7. **Layout affiancato** — bussola a sinistra, readout+Δq/Δr a destra invece che impilati, per ridurre l'altezza del pannello.

Nessun test e2e nuovo — tutto copre via RTL (canvas 2D funziona in jsdom senza mock speciali, sorprendentemente, già collaudato da `ShapePreview`). Verificato visivamente più volte in browser reale via script Playwright one-off (mai committati, puliti a fine sessione).

Totale 1529 Vitest (+11 da 1518), 68 Playwright e2e (invariato).

### Sessione precedente — wishlist CotI: Add Ship placement, Enter shortcut, PD clarity (v2.11.0, #40/#41/#42), #38 chiusa non applicabile

Continuazione della wishlist CotI aperta come issue nella sessione precedente. Tre fix "facili" (piccolo scope, nessun nuovo modello dati):

1. **#40 — Add Ship troppo vicino ai controlli fase**: bottone spostato dallo stack `NEXT PHASE ⟶` a una riga propria sotto la riga utility (undo/redo/🏠/audio/scale/save), su richiesta esplicita dell'utente di separarlo ulteriormente.
2. **#41 — Enter avanza fase**: nuovo handler `keydown` in `HUD.jsx`, stesso gate dei tasti zoom 1/2/3 (`activeModal` check) — disabilitato con un modale aperto per non scatenare submit accidentali. Riusa `handleAdvancePhase` esistente, stessi guard/messaggio di blocco del click.
3. **#42 — chiarezza Point Defence**: `useAttackSetup.js` non esclude più le torrette già sparate da `availableWeapons` — le marca con un flag `fired` invece di ometterle. Il picker armi in `AttackModal.jsx` le mostra disabilitate con badge **FIRED**, e aggiunge un badge **🛡 PD** su Pulse/Beam Laser per chiarire che in MgT2e non esiste hardware PD dedicato — qualunque torretta laser non ancora sparata funge sia da arma normale che da intercettazione PD.

**#38 (icone navi distinte)** — tentato un primo approccio: le 6 silhouette esistevano già da giugno (commit precedente a questa wishlist) ma ogni nave nuova partiva sempre con forma Delta di default, richiedendo selezione manuale ad ogni piazzamento — probabile causa per cui la richiesta CotI persisteva nonostante la feature esistesse. Prima soluzione: default automatico forma-da-tonnellaggio (Needle/Delta/Gunship/Cruiser/Capital per fascia). **L'utente ha respinto l'idea come priva di senso** — questa mappa non ha navi che occupano più esagoni, non c'è concetto di "dimensione" spaziale da rappresentare. Revert pulito (`git revert`, commit singolo, 0cbaa7b) e issue chiusa come **non applicabile**: l'app è un VTT GM-operated per poche/decine di navi a schermo condiviso, non un fleet simulator — nome + colore token già sufficienti per identificare le navi nell'uso reale. Le 6 forme restano disponibili come scelta manuale opzionale.

Nessun test e2e aggiunto — tutte modifiche di layout/logica già coperte da RTL (HUD.test.jsx, AttackModal.test.jsx, useAttackSetup.test.js) o da e2e esistenti che selezionano per ruolo/testo, non per posizione DOM (batch3-features.spec.js per Add Ship).

Totale 1518 Vitest (+12 da 1506: #40/#41 +8, #42 +4; il tentativo #38 aveva aggiunto +8 poi rimossi col revert), 68 Playwright e2e (invariato).

### Sessione precedente — UI text scale + HUD reorder (v2.10.0, #39)

Ultima voce della wishlist CotI "biggest usefulness" ancora aperta. Scoperto che `text-xs` è usato **555 volte** in 42 file (più 34 `text-[10px]`) — non è una patch piccola, è la taglia di testo base di tutta l'app. Chiesto all'utente come procedere: scelto "scaling opzionale" (non bump globale, non solo contrasto).

Investigazione ha rivelato che la lamentela CotI ("hard to read... when ships are close together") punta quasi certamente alle **etichette disegnate sul canvas** (nome nave/hull a 11px, conteggio missili a 7px in `tokenRenderers.js`), non al testo DOM dei modali — due meccanismi completamente diversi (CSS vs `ctx.font`, che non legge le CSS custom property). Implementata soluzione a due binari con un solo controllo:

1. **DOM**: Tailwind v4 espone i token `--text-xs`/`--text-sm`/ecc. come CSS custom property — sovrascritti in `index.css` con `calc(valore-base * var(--ui-scale))`, così tutte le ~600 utility esistenti scalano insieme senza toccare nessun componente. Rinominati i 34 `text-[10px]` (valori arbitrari, non legano a un token theme) in un nuovo `text-2xs` per farli scalare anche loro.
2. **Canvas**: `drawShipLabel`/`drawMissileToken` in `tokenRenderers.js` ora accettano un parametro `uiScale`, moltiplicato sulla dimensione font prima di `ctx.font`.

Controllo: bottone ciclico 🔍N% nell'HUD (100→115→130%, in `uiStore.js`, non persistito — stessa convenzione del toggle audio). Verificato **visivamente in browser reale** (script Playwright one-off, non un test automatico) con screenshot a 100% e 130% — confermato che DOM e canvas scalano insieme.

Nella stessa sessione, richiesta separata: scambiate le posizioni di SAVE e 🏠 nell'HUD.

**Nota per prossima sessione**: il commit `6631001` non aveva il trailer `Fixes #39` (dimenticato — la convenzione vale anche per feature, non solo bugfix). Issue #39 chiusa manualmente via `gh issue close`.

Totale 1506 Vitest (+2 da 1504), 68 Playwright e2e (invariato — verifica UI scale fatta a mano in browser, non aggiunta a e2e).

### Sessione precedente — fix override armi: damageBonus, nome custom, missili (v2.9.2, #46/#47/#48)

Feedback CotI da test reale di v2.9.1 (weapon overrides): 3 bug distinti trovati testando l'editor a mano su Pulse Laser/Particle Barbette/Missile Rack.

1. **#46 — `damageBonus` morto**: campo definito su ogni entry di `weapons.js` (sempre 0 per le armi base) ma mai letto da nessun calcolo danno — `AttackDamageStep` non lo sommava mai al totale. Sempre stato un dead field, mai notato prima perché sempre 0; l'editor #21 lo espone come funzionante ma non lo era. Fix: aggiunto `weaponDamageBonus` alla formula (auto-roll e manuale) e all'etichetta.
2. **#47 — nome custom invisibile in combattimento**: picker armi e log/report mostravano sempre il nome base, mai il `label` dell'override. Scoperto durante il fix che alcune armi hanno `.label` diverso dalla chiave (es. "Ion Cannon Bay (S)" vs "Ion Cannon Bay (Small)") — quindi il fix mostra il nome custom **solo se esiste davvero un override**, altrimenti nessun cambio di comportamento per armi mai toccate.
3. **#48 — override missili mai applicati**: architettura separata dal path direct-fire — `launchMissile` riduceva tutto a un enum `'Standard'|'Torpedo'`, nessun weaponKey/turretSlot salvato sul missile; `MissileImpactModal` calcolava danno con un lookup hardcoded (4D/6D) che non consultava mai `WEAPONS` né l'override. Fix: risolto il peso reale via `resolveWeaponForSlot` al lancio, snapshot di `weaponLabel`/`damageDice` sull'oggetto missile, propagato in **entrambi** i path di impatto (`resolveMovement` vettoriale e `buildNextRoundState` basic mode). Effetto collaterale positivo: anche i missili mai overridati ora mostrano il nome vero arma invece del generico "Standard".

L'utente ha corretto la mia prima chiusura frettolosa: avevo detto "basic mode fuori scope" per il test mancante, ma il fix copriva già basic mode — mancava solo la verifica. Aggiunto test di integrazione basic-mode, verde al primo colpo (confermando che il fix era già corretto lì).

15 test nuovi totali (5 AttackModal #46/#47 + 2 store + 2 AttackModal + 4 MissileImpactModal per #48 + 2 test di integrazione pipeline vettoriale/basic). Nessun test e2e — tutte correzioni di formula/dati su schermate già coperte da e2e (#21) o da flussi RTL completi che arrivano fino alla vera store action (`applyDamage`, `launchMissile`).

Aperte anche 9 issue per il resto della wishlist CotI (#36–#44) e commentata #21 per chiarire lo scope dell'iterazione 1 vs 2.

Rimosso lean-ctx (disinstallato completamente: binario, hook shell, config) e serena (config globale `~/.serena/` + config progetto `.serena/` nel repo) su richiesta esplicita — troppo overhead (hook che intercettavano/bloccavano comandi nativi Grep/Glob/Bash).

Totale 1504 Vitest (+15 da 1489), 68 Playwright e2e (invariato).

### Sessione precedente — wishlist CotI + fix Point Defence/firedTurrets (v2.9.1, #45)

Ricevuto un lungo feedback CotI post-v2.9.0: wishlist di 7 richieste "biggest usefulness" (custom weapon editing esteso, bay missili/torpedo, varianti missili, icone navi, leggibilità testo, posizione bottone Add Ship, scorciatoia Enter=Next Phase) + 2 "nice to have" (chiarezza Point Defence, raggruppamento report PDF) + 1 "lower priority" (gestione Power Ion). Verificato che "custom weapon editing" è coperto solo in parte da #21 iterazione 1 (nome/danno, non range/traits/DM/ammo/mount type) — commentato su #21 per chiarire lo scope invece di aprire un duplicato. Aperte 9 issue nuove (#36–#44) per il resto della lista, ciascuna con la citazione originale e il tag di priorità dell'utente. Preparata (non ancora postata) bozza di risposta CotI che spiega la scelta architetturale dietro la scope-riduzione di #21.

Nello stesso messaggio, segnalato un secondo bug CotI (con screenshot del battle log): un turret laser usato per Point Defence restava disponibile per un attacco normale nello stesso round. Verificato RAW: *CRB p.171* — "a weapon used for point defence cannot be used to make attacks in the same combat round and vice versa." Root cause isolata leggendo il codice, non ipotizzata: `MissileImpactModal.jsx` già marcava il turret via `markTurretFired` al roll di PD, e `useAttackSetup.js` già escludeva i turret marcati dalle armi disponibili in fase Attack — ma `advancePhase` (`battleStore.js:1377`) azzerava `firedTurrets` ogni volta che si entrava in fase Attack, cancellando marcature fatte in fase Movement (dove il PD si risolve) nello stesso round, prima che la fase Attack iniziasse. Il reset corretto (una volta per round) esisteva già in `buildNextRoundState`. Fix: rimosso il reset ridondante in `advancePhase`. Aperta issue #45 subito (convenzione "apri sempre una issue"), poi fix + 2 test di regressione (marcatura sopravvive alla transizione Movement→Attack; il reset una-volta-per-round resta intatto). Nessun test e2e — fix di puro state logic, nessuna UI toccata, catena causale già coperta a unit test (marking + filtering + persistenza attraverso il cambio fase).

Totale 1489 Vitest (+2 da 1487), 68 Playwright e2e (invariato).

### Sessione precedente — GM weapon overrides, backend + form UI + e2e (v2.9.0, #21)

Ripresa del branch `feature/21-weapon-editor` (creato in una sessione precedente con solo l'helper `resolveWeapon`/`resolveTurretWeapon` in `src/utils/weaponOverrides.js`, non ancora wired). Completato in 3 passi:

1. **Wiring nel combattimento** — `resolveWeaponForSlot(turret, weaponName)` aggiunto: applica l'override solo se l'arma è l'unica occorrenza di quel tipo nello slot, altrimenti fallback silenzioso alla definizione base — protegge il linking double/triple turret (*CRB p.168*: armi identiche richieste per sparare insieme con bonus danno combinato). Wired in `useAttackSetup.js` — il `weapon` risolto (usato per `damageDice`/`label` in `AttackModal.jsx`) ora riflette l'override. `/simplify` (4 agent paralleli: reuse/simplification/efficiency/altitude) → applicati fix minori (single-pass loop, ternary appiattita).
2. **UI form** — editor inline in `ShipProfileForm.jsx` (icona ⚙ per chip arma, pannello con nome/damage dice/damage bonus/note, banner "inactive" quando l'arma non è singola nello slot). Reindexing di `weaponOverrides` (mappa indicizzata per posizione) quando un'arma viene rimossa dallo slot, altrimenti gli override "seguirebbero" l'arma sbagliata. `/simplify` su questo secondo diff → estratto `isSingletonInSlot` condiviso da `weaponOverrides.js` (eliminato check duplicato form/resolver), rimosso wrapper componente ridondante, altri cleanup minori. Skippato: fondere l'editor override in `TextField`/`NumField` esistenti (rompe coerenza visiva del pannello compatto), id stabile per arma al posto dell'indice (cambia il data model, fuori scope iterazione 1).
3. **E2E** — richiesto esplicitamente dall'utente data la prima UI reale della feature ("è roba nuova e abbiamo riscritto un po di roba"), in deroga alla convenzione `feedback-no-browser` (di norma Playwright non si lancia per non consumare il rate limit Pro). `e2e/weapon-override.spec.js`: crea profilo con Pulse Laser overridato a 1D (base 2D) via form reale, piazza come player, avanza a fase Attack, tira danno con dadi manuali 6+6 (hit garantito), verifica che il passo Danno mostri "1D + Effect − Armour" (non "2D…") — prova che l'override arriva fino al tiro dadi live, non solo ai test unitari. Debug iterativo non banale: scoperto che il default faction in `AddShipModal` è `'npc'` (serviva click esplicito su "Players" per abilitare l'input dadi manuale), e che con una nave player in campo l'iniziativa richiede `InitiativeModal`'s flusso a dadi manuali invece dell'auto-roll NPC-only di `helpers.js`.

**Retrocompatibilità verificata esplicitamente** (richiesta dall'utente): `weaponOverrides` è additivo puro, nessun allowlist su `profilesStore`/`battleStore`/`io.js` — profili vecchi aprono senza problemi (campo assente, fallback ovunque via `?.`), profili nuovi aprono anche in una build precedente a questa feature (il campo resta portato dallo spread `...t` esistente, mai letto, nessun crash).

Discussione sul semver: proposta iniziale "major" dall'utente, corretta a **minor** (2.8.3 → 2.9.0) — feature nuova additiva, zero breaking change, coerente con la convenzione `feedback-versioning` (patch=bugfix, minor=feature nuova).

Merge `feature/21-weapon-editor` → `main` (fast-forward, nessun conflitto).

Totale 1487 Vitest (+24 da 1463), 68 Playwright e2e (+1).

### Sessione precedente — lazy-load HelpScreen + ChangelogScreen (v2.8.3, #22)

Bundle splitting rimandato da tempo (memoria `project-bundle-splitting`): Vite segnalava chunk > 700 kB. Analisi con `vite-bundle-visualizer` invece di reagire alla sola soglia euristica — trovato `HelpScreen.jsx` (21.6 kB gzip) e `ChangelogScreen.jsx` (43.1 kB gzip, incorpora `CHANGELOG.md?raw`) importati staticamente in `App.jsx`, insieme 64.7 kB gzip (~30% del bundle totale) per due viste opzionali aperte solo via click, mai necessarie al primo render. Fix: `React.lazy()` + `<Suspense fallback={null}>` per entrambe in `App.jsx` (3 punti di rendering: pannello laterale Help, HelpScreen standalone, ChangelogScreen standalone). Nessun costo UX — apertura ora richiede un fetch di 100–200ms, non un problema fuori dal combattimento attivo. Bundle principale sceso da 224 kB a 152 kB gzip, warning Vite sparito. Nessun test nuovo necessario (comportamento coperto dai 1463 test esistenti, nessuna logica di dominio toccata) — verificato che la suite passa integralmente dopo il cambio.

Nella stessa sessione: fix colore rubber-band/thrust-badge (pale yellow, v2.8.2 già rilasciato), aggiunto `.claude/.headroom_wrap_marker.json` al `.gitignore`, commesso config Serena MCP (`.serena/project.yml`, `.serena/.gitignore` — cache esclusa dal suo stesso gitignore).

### Sessione precedente — passingEncounters non persistito in autosave/export/import (v2.8.2)

Richiesta esplicita di audit ("fai una verifica per vedere se save e autosave sono ok", cfr. convenzione `feedback-save-autosave-audit` — ogni nuovo campo top-level in `battleStore` va controllato in 3 allowlist separate: `useAutosave.js` (snapshot + restore mount) e `battleStore.js` (`exportBattleState`/`importBattleState`)). Confrontando i campi delle 3 allowlist con lo stato iniziale dello store, trovato `passingEncounters` (coda "passing encounter" pendenti, guida `PassingAttackModal.jsx`) mancante in tutte e 3 — stessa classe di `pendingMissileImpacts`/`pendingObstacleCollisions` (decisioni GM pendenti), entrambi già persistiti correttamente. `passingEncounters` viene popolato via `setTimeout` dopo l'animazione di movimento e resta pendente finché il GM non lo chiude (`dismissPassingEncounter`) — un autosave, export o reload della pagina in quella finestra perdeva silenziosamente l'incontro pendente, nessun errore. Aperta issue #35 subito (convenzione "apri sempre una issue"), poi fix: aggiunto il campo a tutte e 3 le allowlist, +6 test di regressione (snapshot autosave, restore mount, export/import round-trip). Nessun altro campo mancante trovato — tutti gli altri campi top-level combaciano tra le 3 allowlist.

Aggiunta anche una sezione al `CLAUDE.md` del progetto: valutare prima se `/simplify` e Playwright servono davvero, prima di lanciarli (skip su fix banali/doc-only o logica pura già coperta da unit test).

Totale 1463 Vitest (+6 da 1457), 67 Playwright e2e (invariato — fix di puro state plumbing, coperto da test unitari sulle 3 allowlist).

### Sessione precedente — Overload M-Drive severe failure critical hit fix (v2.8.1)

Segnalazione CotI di follow-up: la penalità cumulativa DM-2 (#32) funzionava, ma il critical hit su fallimento severo (Effect ≤ -6) non veniva mai applicato. Confermato sul PDF CRB p.171: *"If the check fails with an Effect of –6 or less, the manoeuvre drive suffers a critical hit with Severity 1."* Tre problemi concorrenti in `ActionModal.jsx`: (1) `handleRoll` chiamava `applyEffect` solo su successo (o per `aid_gunners`) — ma Effect ≤ -6 è per definizione un fallimento, quindi quel path non veniva mai raggiunto; (2) `useActionEffects`'s case `overload_drive` non controllava mai `effect`, applicava solo il bonus +1 Thrust incondizionatamente; (3) il testo di warning in UI era annidato nello stesso condizionale success-only del punto (1), quindi codice morto per il suo stesso caso d'uso. Fix: gate allargati per ammettere anche `overload_drive` con `effect <= -6`, applicato il critical via `addCriticalHit` esistente, con `Math.max(existingSeverity, 1)` per non declassare un critical M-Drive preesistente peggiore. +5 test (effect esatto -6, sotto -6, fallimento ordinario senza critical, nessun downgrade, successo non tocca criticalHits). Aperta issue #34 su richiesta esplicita dell'utente ("apri sempre una issue" — nuova convenzione permanente, salvata in memoria).

Totale 1457 Vitest (+5 da 1452), 67 Playwright e2e (invariato — fix di logica pura, coperto da test RTL con render+click reali; verifica e2e dal vivo tentata ma non completata per complessità del flusso PLAYER/dadi manuali su initiative, giudicata non necessaria data la copertura RTL).

### Sessione precedente — Generic weapon bays + refactor DM plumbing (v2.8.0)

1. **Generic weapon bays: Fusion Gun, Meson Gun, Particle Beam, Railgun Bay (#23)** — richiesta CotI su bay weapons oltre l'Ion Cannon Bay già implementato. Verificate le stat esatte sul PDF HG p.31–33 (12 nuove entry in `weapons.js`, Small/Medium/Large per famiglia). Meson Gun Bay ha `AP ∞` (ignora tutta l'armatura) — `getApValue` esteso per risolverlo a `Infinity`, con display corretto "∞" invece di "Infinity" in `AttackModal.jsx`. Aggiunto il DM generico bay-vs-bersagli-piccoli (HG p.31: DM-2 ≤2000t / DM-4 ≤100t, soglie inclusive) via `bayWeaponSmallShipDM` in `combat.js` — si applica **retroattivamente anche all'Ion Cannon Bay** preesistente, che non lo riceveva mai. Costo Hardpoint (1 Small/Medium, 5 Large) già gestito gratis dal codice esistente (`slotHardpointCost`). Verificato anche dal vivo in browser (screenshot DM Summary + roll reale).
2. **Refactor architetturale: DM plumbing generico (#33)** — aperta durante il `/simplify` su #23: aggiungere un nuovo DM d'attacco richiedeva toccare 5 punti a mano tra `combat.js`/`useAttackSetup.js`/`AttackModal.jsx`. `useAttackSetup.js` ora costruisce un array ordinato `dmEntries` come unica fonte di verità; `AttackModal.jsx` renderizza il DM Summary con un `.map()` generico; `rollAttack` è ora generico su qualunque DM nominato (`{ diceOverride, ...dmValues }`), zero rotture sui test esistenti grazie ai rest-params. Un secondo `/simplify` pass su questo stesso refactor ha spostato la policy "quali righe mostrare sempre" fuori dall'hook (era una decisione di UI infilata nel layer di calcolo) e deduplicato `totalDM` (ricalcolato 3 volte, ora una sola).
3. **Metodologia**: due `/simplify` pass completi (4 agenti paralleli ciascuno: reuse/simplification/efficiency/altitude) su #23 e #33. Findings applicati: test helper duplicato in `useAttackSetup.test.js`, guardia mancante per futuri Missile/Torpedo Bay, `totalDM` deduplicato, `alwaysShow` spostato in `AttackModal.jsx`, costante `EVASIVE_DM_KEY` per evitare drift su rename. Un finding (architettura `dmBreakdown` shotgun-surgery) è diventato l'issue #33 stessa; un altro (genericità di `rollAttack` come possibile over-generalization) scartato esplicitamente perché era l'obiettivo dichiarato del refactor, non un effetto collaterale.

Totale 1452 Vitest (+99 da 1353), 67 Playwright e2e (invariato, refactor puramente interno già coperto da test di rendering RTL + verifica browser precedente).

### Sessione precedente — Overload M-Drive cumulative penalty + Initiative citation fix (v2.7.3)

Due segnalazioni CotI distinte, entrambe verificate contro i PDF ufficiali prima di intervenire:

1. **Overload M-Drive DM−2 cumulativo mai applicato (#32)** — CRB p.171: *"This check suffers a cumulative DM–2 each time it is attempted after the first."* `crewActions.js` descriveva già la regola nel testo, ma `handleRoll` in `ActionModal.jsx` usava solo lo skill engineer, senza alcun tracking dei tentativi. Aggiunto contatore `overloadDriveAttempts` per nave (`battleStore.js`) e action `recordOverloadDriveAttempt`, incrementata ad ogni tentativo (successo o fallimento). `ActionModal.jsx` applica `-2 × tentativi` sopra la skill DM e mostra un warning ambra col conteggio prima del tiro. **Nessun reset in-app**: la manutenzione RAW richiede 1D ore fuori dal ciclo di combattimento — scelta esplicita dell'utente, penalità cumulativa per tutta la battaglia. Trovato anche un secondo bug doc in `HelpScreen.jsx`: descriveva l'azione con difficoltà "8+" invece di "Difficult 10+", bonus "+Effect" invece di "+1 fisso", citazione CRB p.167 invece di p.171 — corretto insieme. +10 test (`battleStore.test.js`, `ActionModal.test.jsx`).
2. **Citazione Initiative errata in tutto il codebase (CRB p.160 → p.165)** — verificato che CRB p.160 è la sezione Sensors, non Initiative. La regola vera ("Initiative is rolled once for each ship... 2D + Pilot skill + Thrust score") è a p.165. Corretto in 10 file (codice, test, README, field-manual, spec) più un commento di follow-up sulla issue #18 già pubblicata. Verificato anche il Traveller Companion (pp.169–186): nessuna regola lì sul mid-battle join — il RAW gap resta confermato con la pagina giusta.

### Sessione precedente — Overload M-Drive persistence + computeClampedDelta axial undershoot (v2.7.2)

### Sessione corrente — Overload M-Drive persistence + computeClampedDelta axial undershoot (v2.7.2)

Segnalazione CotI su Overload M-Drive: una nave Thrust 7 in modalità vettoriale applicava sempre solo 6 esagoni di thrust, sia prima che dopo un check di Overload M-Drive riuscito ("+1 Thrust next round" mai osservato). Il reporter stesso segnalava due ipotesi distinte, entrambe risultate bug reali e indipendenti — più una terza segnalazione di follow-up sulla modalità Basic che si è rivelata essere lo stesso bug #1 osservato in un contesto diverso.

**Bug #1 — Overload M-Drive bonus mai attivo (#30)**: `overloadDrive` scriveva il bonus direttamente su `thrustBonusThisRound`, lo stesso campo letto per il thrust disponibile del round *corrente*. Ma Overload M-Drive si usa in fase Actions (dopo che l'Acceleration di quel round è già avvenuta) — il reset al boundary round in `buildNextRoundState` azzerava il bonus prima che l'Acceleration del round successivo potesse mai leggerlo. Fix: stesso pattern pending/attivo già usato per il bonus iniziativa Leadership — nuovo campo `thrustBonusNextRound` (pending), attivato in `thrustBonusThisRound` al boundary successivo. Il bug era mode-agnostic (`buildNextRoundState` opera sull'array `ships` indipendentemente da `combatMode`), quindi la stessa causa spiegava anche la segnalazione di follow-up in modalità Basic (`BasicManoeuvreModal.jsx` legge lo stesso campo) — nessun fix aggiuntivo necessario lì.

**Bug #2 — computeClampedDelta sottostima 1 hex su 3/6 direzioni assiali (#31)**: verificando la seconda ipotesi del reporter ("il cap a 6 sembra strano, verifica anche il profilo nave") con un test e2e reale (drag sul canvas, non chiamata diretta allo store), riprodotto esattamente il sintomo: nave Thrust 7 in profilo pulito, drag lungo un asse puro → solo 6 hex applicati. Causa: `computeClampedDelta` (`src/utils/hex.js`) usa `scale = (thrustAvailable - 0.5) / rawMag` — per le 3 direzioni assiali pure (q:0,r:-1 / q:-1,r:0 / q:-1,r:1) questo produce sempre un tie esatto `.5` nell'arrotondamento cubico, che `hexRound` risolve verso l'origine, perdendo 1 hex — deterministico per QUALSIASI Thrust intero, non solo 7. I test unitari esistenti asserivano solo `<= thrustAvailable`, mai l'uguaglianza esatta, quindi il bug è passato inosservato. Fix: scale di partenza non biasata (`thrustAvailable / rawMag`) + loop di crescita simmetrico a quello di riduzione esistente. Verificato su tutte le 6 direzioni × Thrust 1-9, 5000 casi random, e via e2e reale (fallisce sul codice vecchio, passa col fix).

**Trovato durante il lavoro (non richiesto, side-effect della verifica e2e)**: un test e2e preesistente (`batch3-features.spec.js` "SELECT HEX ON MAP flow") falliva non per flakiness ma perché testava un flusso UI irraggiungibile — `AddShipModal`'s deferred-placement branch non era mai raggiungibile in modalità vectorial (l'unico entry point, right-click "Add ship here", passa sempre un hex). Aggiunto un pulsante "➕ ADD SHIP" nell'HUD che apre il modale senza hex, rendendo il flusso (e il test) realmente raggiungibile. Stesso pattern del dead code già noto in `ThrustModal.jsx`.

**Trovato durante il doc-sync (non richiesto)**: `doc/field-manual.md` §10.2 descriveva Overload M-Drive in modo sbagliato su tre punti — difficoltà (8+ invece di Difficult 10+), effetto (+Effect questo round invece di +1 fisso il round successivo), citazione (CRB p.167 invece di p.171). Verificato contro il PDF ufficiale (CRB p.171): il codice era già RAW-corretto (`crewActions.js` difficulty 10, `ActionModal.jsx` fixed +1), solo la documentazione era sbagliata. Corretta.

Aperte issue [#30](https://github.com/wolfmanIII/thrust-and-drift/issues/30) e [#31](https://github.com/wolfmanIII/thrust-and-drift/issues/31), entrambe chiuse via `Fixes #N` nei commit di fix (nuova convenzione adottata questa sessione). +2 test in `battleStore.test.js` (overloadDrive, riscritti — i vecchi certificavano il bug come comportamento corretto), +7 in `hex.test.js` (6 direzioni × Thrust 1-9 + caso di riproduzione), +1 file e2e nuovo (`e2e/overload-mdrive.spec.js`, 2 test). Totale 1339 Vitest (+7 da 1332), 65 Playwright e2e (+2 da 63). Bump patch 2.7.1 → 2.7.2 (bugfix, non feature — il pulsante ADD SHIP è un side-effect di rendere raggiungibile codice morto preesistente, non una feature richiesta) eseguito solo dopo richiesta esplicita ("prepara i doc e le pagine per il bump di versione").

### Sessione precedente — Ion Cannon Bay bug fix (v2.7.1)

Quarta segnalazione dallo stesso thread CotI, stavolta un bug reale (non richiesta di feature): screenshot del log battaglia mostra un Small Ion Cannon Bay che infligge 170 danni Hull normali, distrugge la nave bersaglio e scatena una cascata di critical hit standard — comportamento identico a un'arma cinetica/energetica normale, non a un'arma Ion. Conferma successiva del reporter con più test: Ion Cannon (barbette) funzionava correttamente ("-70 Power"), ma tutte e tre le varianti Bay restavano rotte (Small → 200 Hull dmg, Large → 3200 Hull dmg su una nave da 500 Hull).

Verifica RAW: *High Guard Update 2022*, p.32 — Ion Cannon Bay usa lo stesso meccanismo di disruzione sistemi della barbette Ion Cannon (HG p.30): nessun danno Hull, nessun critical, sottrae il danno tirato dal Power bersaglio ignorando l'armatura. Confermato bug, non ambiguità di regole — `doc/field-manual.md` documentava già correttamente il comportamento atteso.

Causa: `src/data/weapons.js` corretto (tutte e 4 le armi Ion hanno `traits: ['Ion']`, `ignoresArmour: true`). Il bug era nel routing in `AttackModal.jsx:1514` — confronto stringa hardcoded `weaponKey === 'Ion Cannon'` che intercetta solo la variante barbette; le tre varianti Bay fallivano il check e cadevano nel path danno Hull normale invece che nello step "Ion Disruption" (riduzione Power).

Aperta issue [#29](https://github.com/wolfmanIII/thrust-and-drift/issues/29). Fix: sostituito il check con `weapon?.traits?.includes('Ion')`, coerente con come `ignoresArmour` è già derivato da `traits` altrove. +1 test di regressione in `AttackModal.test.jsx` (verificato che fallisce sul codice vecchio, passa sul fix). Totale 1332 Vitest (+1 da 1331). Bump patch 2.7.0 → 2.7.1 (bugfix, non feature) su package.json, Dashboard.jsx badge, field-manual.md header, CHANGELOG, README, HANDOFF — eseguito solo dopo richiesta esplicita dell'utente, non in automatico subito dopo il fix (vedi nota di processo sotto). Nessuna modifica ai testi di regole nei 7 file doc-sync: erano già corretti, il bug era solo nel codice.

**Nota di processo**: in questa sessione avevo inizialmente bumpato versione/changelog/doc-sync in automatico subito dopo il fix, senza che fosse richiesto — l'utente ha corretto (non farlo più senza richiesta esplicita), ho fatto revert, e ho rifatto il bump solo quando poi lo ha chiesto esplicitamente ("prepara i doc e le pagine per il bump di versione"). Vedi memoria `feedback-version-bump-trigger`.

### Sessione precedente — Missile Barbette variable salvo (v2.7.0)

Terza segnalazione CotI dallo stesso thread (dopo #26/#27 già rilasciate in v2.6.0): *"lasciare che le missile barbette sparino un numero variabile di missili, da 1 a 5, invece di sparare sempre tutti e 5"*. Il segnalante stesso riconosceva che RAW è un salvo fisso di 5.

Verifica RAW: *High Guard Update 2022, p.30* — *"A missile barbette fires five missiles at a time and holds enough missiles for five full salvos (a total of 25 missiles)"*. Nessuna FAQ/errata la modifica: RAW è salvo fisso 5, quindi la richiesta è esplicitamente una house rule opzionale, non un bug. Aperta issue [#28](https://github.com/wolfmanIII/thrust-and-drift/issues/28). Chiesto all'utente come esporla (nessun toggle rules-system esisteva già in app): scelto uno stepper libero 1–5 sempre attivo, stessa UX di Torpedo/Missile Rack, senza gate opzionale — deviazione RAW dichiarata a design, non nascosta dietro un flag.

1. **`AttackModal.jsx`** — rimosso il ramo JSX "Fixed salvo" per `Missile Barbette`; ora usa lo stesso stepper 1–maxSalvo di Rack/Torpedo. `maxSalvo` per Barbette = `Math.min(5, ammoLeft)`. Default alla selezione dell'arma resta 5 (punch massimo invariato) ma clampato a `ammoLeft` se restano meno di 5 missili in magazzino. Nessuna modifica a `spendMissileAmmo`/`launchMissile`/calcolo danno — già parametrizzati sul count.
2. **Test**: +2 in `AttackModal.test.jsx` (default 5 + stepper giù a 3; cap a ammo residuo quando <5 missili rimasti). Totale 1325 Vitest (+2 da 1323).
3. **Doc sync**: CHANGELOG v2.7.0, field-manual §9.6 Missile Barbette riscritta, HelpScreen sezione "LAUNCHING MISSILES", README riga Missile launch, spec.md (commenti tipo `MissileSalvo`/`WeaponId`). Combattimento-Spaziale.md/Vettoriale.md verificati — nessun riferimento diretto al salvo Barbette, nulla da aggiornare.

   Richiesta di follow-up nella stessa sessione: *"controlla se save e autosave sono ok anche con le modifiche precedenti non solo per questa"*. Audit dell'intera catena di persistenza (`useAutosave.js` + `exportBattleState`/`importBattleState` in `battleStore.js`), non solo del diff Missile Barbette:

4. **Campi per-nave/profilo** (`holographicControls`, `hardpoints`, `linkedCount`, il nuovo salvo Barbette) — nessun problema: `ships[]`/`profiles[]` vengono serializzati per intero da autosave e da export/import, senza allowlist interna, quindi ogni nuovo campo dentro quegli oggetti è già al sicuro.
5. **Campi top-level dello `BattleState`** — trovati 3 gap reali (il `git log` di `useAutosave.js` mostra 5+ fix storici dello stesso tipo, è un pattern ricorrente in questa area): `pendingMissileImpacts` (impatti missile in coda per risoluzione danno — mancava sia da autosave **che** da export/import, il gap più grave: un refresh/crash a metà risoluzione cancellava silenziosamente l'impatto in coda), `pendingObstacleCollisions` (mancava solo da autosave — l'export/import manuale ce l'aveva già), `shipAddedThisRound` (flag house-rule per il reroll iniziativa a metà round — mancava da entrambi). `passingEncounters` controllato ma lasciato fuori: è transiente per design, svuotato prima che finisca l'animazione della fase movimento.
6. **Fix**: aggiunti i 3 campi a `extractBattleSnapshot`/`hasSignificantChange`/restore-on-mount in `useAutosave.js` e a `exportBattleState`/`importBattleState` in `battleStore.js`. +6 test (+3 `useAutosave.test.js`, +3 `battleStore.test.js`). Totale 1331 Vitest (+6 da 1325). Tutto tenuto su v2.7.0 (nessun bump aggiuntivo, su richiesta esplicita).
7. Salvata nuova memoria persistente (`feedback-save-autosave-audit.md`): controllare sempre le 3 allowlist di persistenza quando si tocca lo stato di battaglia, non solo il diff della feature del momento.

### Sessione precedente — Missile Rack salvo cap + Holographic Controls (v2.6.0)

Triage di due segnalazioni CotI, entrambe risolte nella stessa sessione e rilasciate insieme come v2.6.0 (nessun deploy intermedio a v2.5.1, quindi versione unica anziché due bump separati):

1. **Fix #26 — Missile Rack salvo non limitato per torretta**: `maxSalvo` in `AttackModal.jsx` per `Missile Rack` usava `ammoLeft` (l'intero magazzino missili della nave) invece di essere limitato al numero di componenti Missile Rack effettivamente montati nella torretta selezionata (`linkedCount`, già calcolato in `useAttackSetup.js` per il bonus danno ma mai usato per il cap). Una torretta tripla mista (Beam Laser / Missile Rack / Sandcaster) permetteva di lanciare l'intero magazzino invece di 1 missile/round; una torretta tripla omogenea di rack non era limitata a 3. Analogo al cap esistente per Torpedo (`min(3, ammoLeft)`). +2 test in `AttackModal.test.jsx` (torretta mista → cap 1, torretta tripla omogenea → cap 3).

2. **Feature #27 — Holographic Controls bridge option**: nuovo campo boolean `holographicControls` sul profilo nave (default `false`), toggle in `ShipProfileForm.jsx` sezione Combat Stats. Quando attivo, `rollAllInitiative` applica **DM+2** al tiro di iniziativa della nave (CRB p.186 / HG Update 2022 p.31) — passato come nuovo parametro `holographicControlsDM` a `rollInitiative` in `combat.js`. Mostrato nel preview live (pre-conferma) e nel breakdown risolto (`+ Holo:2`) di `InitiativeModal.jsx`. Non serviva il concetto di "bridge design option" completo ipotizzato nell'issue: bastava un campo diretto sul profilo, senza introdurre un sotto-sistema bridge (fuori scope, l'app non fa costruzione navi). +3 test (2 `combat.test.js`, 1 `battleStore.test.js`).

Totale +5 test. Doc sync: CHANGELOG v2.6.0 (sezioni Added + Fixed), field-manual §6.1.2 nuova + formula iniziativa + §9.6 Missile Rack, Combattimento-Spaziale.md §4.2.1 nuova, spec.md formula `rollInitiative`, HelpScreen, README, package.json + Dashboard badge.

### Sessione precedente — Ship Roster redesign (v2.5.0)

Redesign incrementale del roster navi nel Tactical Display della Dashboard (autosave + preview pre-import), costruito un pezzo alla volta su richiesta diretta durante la sessione:

1. **Token silhouette** — sostituito il pallino colore piatto con l'icona nave (`useShipTokenIcon`, stessa forma/colore del token sulla mappa e delle bento card), portato da tac-and-lock e poi ingrandito a 40px. Nome/classe impilati in una colonna per liberare lo spazio orizzontale necessario.
2. **THRUST / ARMOUR** — colonna con thrust nominale da profilo e armour corrente (riflette eventuali riduzioni da Ion Cannon).
3. **STATUS** — badge con priorità 💥 DESTROYED (rosso) → ⚔ DOGFIGHT (ambra) → ⚔ BOARDING (rosso); default ○ NEUTRAL (grigio, fazione neutrale) o ● COMBAT (ciano) quando nessuno stato speciale è attivo.
4. **Telemetria** — POS/VEC (posizione esagonale + vettore) in modalità Vectorial; in modalità Basic le navi non hanno posizione/vettore reali (placeholder `{0,0}`), quindi la colonna mostra invece **RANGE**, la banda di distanza dal nemico più vicino calcolata da `rangeBands`.
5. **Doc sync + bump v2.5.0**: CHANGELOG, README (corretto anche un conteggio test stale: 1294→1318 unit, 26→63 e2e — la cifra e2e non rifletteva più `batch1-3-features.spec.js`/`battle-report.spec.js` da sessioni precedenti), field-manual §2.2.1 nuova, HelpScreen, package.json + Dashboard badge.

Nessun nuovo test dedicato: modifica puramente di visualizzazione su dati già presenti nello stato di battaglia (`ship.profile.thrust/armour`, `isDestroyed`, `inDogfight`, `inBoarding`, `faction`, `position`, `vector`, `rangeBands`). La suite esistente (1318 Vitest) resta verde senza modifiche.

### Sessione precedente — Hardpoint budget (v2.4.0)

Follow-up dell'issue [#24](https://github.com/wolfmanIII/thrust-and-drift/issues/24): mentre si fixava il bug torpedo/quad-turret, è emerso che l'app non applicava affatto il budget Hardpoint (CRB p.183: 1 Hardpoint ogni 100 tonnellate scafo intere; navi sotto 100t hanno Firmpoint — 1/2/3 a seconda della fascia; HG p.31: Large Bay costa 5 Hardpoint invece di 1). Aperta issue dedicata [#25](https://github.com/wolfmanIII/thrust-and-drift/issues/25).

1. **`src/utils/hardpoints.js`** (nuovo) — `hardpointBudget(tonnage)`, `slotHardpointCost(turret)`, `totalHardpointsUsed(turrets)`. Verificato contro tutte le 34 navi del catalogo: 0 violazioni (il primo tentativo con `Math.floor(tonnage/100)` dava falsi positivi su tutti i piccoli scafi sotto 100t, perché la regola Firmpoint non era ancora implementata).
2. **`ShipProfileForm.jsx`** — readout live `HARDPOINTS n/n` nell'header sezione Weapons; `addWeapon` blocca l'aggiunta di una nuova arma a uno slot vuoto se sforerebbe il budget. Le navi/profili esistenti non vengono mai invalidati retroattivamente — il check si applica solo alle nuove aggiunte.
3. **Test**: +10 in `hardpoints.test.js`, +6 in `ShipProfileForm.test.jsx`, +6 e2e Playwright (`e2e/hardpoint-budget.spec.js`, autorizzato esplicitamente per questa sessione). Totale 1318 Vitest (+16 da 1302) + 28 e2e (+6 da 22).
4. **Doc aggiornati**: field-manual.md (nuovo §2.3.1), HelpScreen.jsx (stessa sezione), CHANGELOG v2.4.0, package.json + Dashboard badge.
5. Issue [#24](https://github.com/wolfmanIII/thrust-and-drift/issues/24) chiusa (fix già deployati in v2.3.6); [#25](https://github.com/wolfmanIII/thrust-and-drift/issues/25) tracciava questo lavoro.

### Sessione precedente — CotI bug fixes: Torpedo quad turret + PD auto-roll (v2.3.6)

Segnalazione CotI, due bug distinti in `AttackModal.jsx` / `ShipProfileForm.jsx`:

1. **Torpedo (barbette) combinabile in quad turret** — RAW-check su HG p.31 (Torpedo Barbette: "holds three torpedoes" = capacità munizioni di UN barbette, non salvo per-round) e HG p.81 (Quad Turret: esplicitamente un meccanismo solo-turret). Root cause: `ShipProfileForm.jsx` non distingueva `mount: 'turret'` da `mount: 'barbette'/'bay'`, lasciando fino a 4 armi di qualsiasi tipo per slot. Fix: barbette/bay cappate a 1 per slot (dropdown filtrato + guard a livello di stato in `addWeapon`, indipendente dalla UI). `ShipDetailModal.jsx` corretta di conseguenza — uno slot barbette/bay mostra **Barbette**/**Bay**, mai "Turret".
2. **PD contro missili/torpedo senza auto-roll opt-in** — `MissilePdStep` in `AttackModal.jsx` forzava input manuale 2D6 per le navi player, senza il pulsante 🎲 presente invece in `AttackDamageStep` e altri step. Aggiunto lo stesso pattern.
3. **Doc aggiornati**: field-manual.md (§9.5 Ship Detail Weapons, §9.6 Point Defence, §per-slot firing limit), HelpScreen.jsx (stesse sezioni), CHANGELOG v2.3.6.
4. **Test**: +6 in `ShipProfileForm.test.jsx` (barbette/bay single-mount, dropdown filtering), +2 in `ShipDetailModal.test.jsx` (label Barbette/Bay). 1302 test totali (+8 da 1294).
5. **Issue GitHub**: [#24](https://github.com/wolfmanIII/thrust-and-drift/issues/24) — entrambi i bug documentati con root cause analysis.

**Nota metodologica**: l'utente ha esplicitamente richiesto di seguire sempre il RAW su ambiguità di regole, mai proporre house rule come alternativa. Salvato in memoria (`feedback_raw_fidelity`).

### Sessione corrente — v2.0.0: Discrete Zoom + PDF Report + Test Suite

1. **Spec §13.10** (`7149514`, prev session) — §13.10.1 Scale Mappa Discrete documentata come ✅ COMPLETATA; §13.10.2 Resoconto PDF espansa con dati completi (componente, trigger, sorgenti dati, struttura contenuto, meccanismo print). Ora entrambe ✅ COMPLETATE.

2. **BattleReportModal.jsx** (prev session) — Legge `ships`, `log`, `round`, `combatMode` da battleStore; `closeModal` da uiStore. Raggruppa log per round. Pulsante `⎙ Print / Save PDF` → `window.print()`. Sezione `id="battle-report-print"` con attributi semantici `data-print-accent/red/green`. `THRUST &amp; DRIFT` via HTML entity. `variant="dialog"`, `width="max-w-4xl"`.

3. **App.css** (prev session) — Blocco `@media print` aggiunto in cima: body `visibility:hidden`, `#battle-report-print` `position:fixed` white background, override colori semantici via selettori `[data-print-*]`.

4. **App.jsx** (prev session) — Import + entry `battleReport: BattleReportModal` in `MODAL_MAP`; pulsante `⎙ Report` in `TopRightControls`.

5. **Test unitari v2.0** (prev session) — `BattleMap.test.jsx`: zoom buttons C/T/S, stato attivo TACTICAL default, click dispatch verso `animateZoom(2.5/1.0/0.45)`, trasferimento stile attivo, shortcut 1/2/3, guard modale aperto. `BattleReportModal.test.jsx`: header, roster navi (Active/WRECK/critici/faction), log (placeholder, messaggi, header round, raggruppamento, 7 label fase), print button → `window.print()`. Pattern `vi.hoisted()` per mock `animateZoom` ref.

6. **Playwright e2e suite** (prev session) — `playwright.config.js`: Chromium, `reuseExistingServer`, `testDir: './e2e'`. `e2e/helpers.js`: `startNewBattle()` naviga a `/` → clic `NEW SESSION` → attende `Tactical (2)`. `e2e/zoom-levels.spec.js`: 12 test (C/T/S visibili, TACTICAL attivo default, click, ciclaggio, shortcut 1/2/3, guard modale Legend). `e2e/battle-report.spec.js`: 10 test (pulsante visibile, apertura modale, titolo, round, combat mode, empty roster/log, Print visibile, Print chiama `window.print()`, chiusura con ×/ESC/backdrop). Fix: `getByText('Round 1', { exact: true })`, `getByRole('button', { name: 'Close' })`, `getByRole('heading', { name: /Legend/ })`.

7. **Bump versione + doc sync** (questa sessione) — `package.json` 1.24.3 → 2.0.0; CHANGELOG entry v2.0.0; README Features + Running Tests + Tech Stack; CLAUDE.md PROJECT STRUCTURE; HANDOFF; spec §13.10.2 ✅; field-manual §17 Zoom + §17.2 Battle Report; HelpScreen nuove sezioni.

### Sessione precedente — i18n + Playwright e2e (v1.24.3)

1. **i18n — DogfightNotificationModal** (`ba217d2`) — 3 stringhe italiane residue tradotte: "Thrust libero" → "Thrust free", "FUGGITIVO EVADE" → "EVADER ESCAPES".
2. **Playwright dogfight** (`4228196`) — `playwright/test-dogfight.mjs`: headless Chrome, flusso completo DogfightNotificationModal → HUD tracker → DogfightRoundModal → pilot check → probe attack-phase exclusion.
3. **Playwright boarding** (`4228196`, `19ddc9b`) — `playwright/test-boarding.mjs`: ships a (5,3)/(6,3) per evitare canvas center (offset={0,0}); flusso BOARD → BoardingSetupModal → ContactModal → ConflictModal → OutcomeModal; probe re-board assente per navi già in boarding (fix false positive: usa `.absolute.z-50` + regex `^Board` invece di `body.textContent()`).
4. **Playwright obstacles** (`247c909`) — `playwright/test-obstacles.mjs`: piazzamento via context menu, canvas thrust targeting (start/ESC), movement collision (wait 2500ms per setTimeout), nebula sensor lock in ActionModal, rimozione ostacolo.
   - Finding: `ThrustModal.jsx` è dead code — non nel MODAL_MAP, obstacle path warnings mai mostrate; canvas targeting è il sistema reale.
5. **BattleLog drag fix** (`c10802d`) — aggiunto `isDragging` state; `transition-[height]` disabilitato durante il drag per evitare resize a scatti. Portato da tac-and-lock.

### Sessione precedente — UX polish + Legend carousel (v1.24.1–1.24.2)

1. **Field Manual overlay** (`768b9d7`, `5673892`) — pulsante `?` in `TopRightControls` (App.jsx, accanto a Legend); apre HelpScreen come dialog modale. `HelpScreen` riceve prop `onBack` opzionale per non navigare al dashboard quando aperto in overlay. Rimosso dall'HUD action row (sovrapponeva le ship cards in basic combat con undo/redo visibili).
2. **Obstacle abbreviations** (`9e0c1d6`) — `obstacleRenderers.js`: tutte le zone non-gravity mostrano abbreviazione fissa al centro (`AST`/`AST-D`/`DEB`/`NEB`); label GM affiancato se presente.
3. **Lint** (`bf53aa6`) — rimossi import inutilizzati (`rollDogfightPilot`, `vi`).
4. **Legend — Obstacles section** (`f52c62b`, `53b005f`) — 5 icone SVG per tipo ostacolo in `LegendModal`; fill/stroke/dash identici al canvas renderer; sezione sempre visibile (non condizionata a `obstaclesEnabled`).

### Sessione precedente — Obstacles system (v1.24.0)

Implementazione completa del sistema ostacoli (house-rule, vectorial only, off by default):

1. **`utils/obstacles.js`** (`61ab6b4`) — spatial queries, budget movimento (2pt/field hex), cover DM.
2. **`battleStore.js`** (`7efc32b`) — `addObstacle/removeObstacle/updateObstacle`, `toggleObstaclesEnabled` (phase guard: solo setup), `resolveMovement` obstacle-aware, `pendingObstacleCollisions`, export/import.
3. **Canvas** (`9301fea`) — `obstacleRenderers.js` + layer 1b in `useCanvasRenderer`; spatial hash `useMemo` per O(1) lookup a 60fps.
4. **`ObstacleCollisionModal`** (`95d7356`) — pilot check + danno a due step; 4 tipi/densità.
5. **`PlaceObstacleModal` + `ObstacleContextMenu`** (`3815155`) — add/edit/remove via context menu.
6. **HUD toggle** (`b05a713`) — `obstaclesEnabled` visibile solo in setup/vectorial.
7. **Attack DM** (`08f5dab`) — cover DM da ostacoli in `useAttackSetup`.
8. **ActionModal** (`1a73af6`) — sensor lock disabilitato in nebula.
9. **ThrustModal** (`cd7220b`) — banner path warnings per field e gravity well.
10. **Test** (`80ceab2`, `fbd1a0e`) — 33 test in `obstacles.test.js`, +329 righe in `battleStore.test.js`, 211 in `ObstacleCollisionModal.test.jsx`, 190 in `PlaceObstacleModal.test.jsx`. 1050 test totali.
11. **Doc** — `obstacles-system-design.md` aggiornato (non-RAW, movement budget, armor ruling, gravity well scope); `field-manual.md` §16 aggiunto; CHANGELOG v1.24.0; HelpScreen §Obstacles.

### Sessione precedente — Reddit bug fixes (v1.23.0)

7 fix implementati da segnalazioni Reddit:

1. **FIX-01** (`0376b50`) — Banner `⚠ MANUAL` sui critici descrittivi in AttackModal.
2. **FIX-02** (`0376b50`) — Repair check difficulty scala con severity: Average 8+ (Sev 1–2), Difficult 10+ (3–4), Very Difficult 12+ (5–6).
3. **FIX-03** (`0376b50`) — Selector critico in ActionModal; `repairCritical(shipId, critIndex)` invece di sempre index 0.
4. **FIX-04** (`b5df149`) — `spendMissileAmmo` chiamato in `handleAllIntercepted`; ammo detratta anche quando PD intercetta tutto prima del lancio.
5. **FIX-05** (`4128e56`) — `currentPower ≤ 0` svuota weapon list in `useAttackSetup` e blocca sensori in `ActionModal`. Banner rosso `⚡ POWER OFFLINE` in AttackModal.
6. **FIX-06** (`c447bcc` + `20a0fa7`) — Leadership bonus RAW: attiva all'inizio del round successivo, dura 1 round. `buildNextRoundState` applica `initiativeBonusNextRound`, ri-ordina `initiativeOrder`, imposta `initiativeTemporaryBonus`; boundary dopo rimuove e ri-ordina di nuovo. Badge `↑ini` in PhaseTracker.
7. **FIX-07** (`ff957a0`) — Display ion power mostra round rimanenti e `OFFLINE` quando Power = 0.

FIX-08 (hardened per-sistema) differito a v1.24.0.

### Sessione precedente — Test coverage gaps + doc sync (v1.22.3)

1. **test(dogfight): 16 nuovi test** (`5029962`) — coprono i gap rimasti dopo v1.22.2/v1.22.3: `dexDM` in `rollDogfightPilot` (parametro e `breakdown sums to total`); suite complete per `freeThrust`, `computeShipDMs`, `bestPilot`, `escapeCheckTotals` (estratte da `DogfightRoundModal` in REF-01 ma mai testate). `dogfightDM` verificato in `rollAttack` (combat.test.js).
2. **fix(dogfight): `extraEnemyDM` non ritorna più IEEE-754 `−0`** (stessa commit) — `computeShipDMs` usava `-(Math.max(0, n))` che produce `−0` con un solo nemico; sostituito con ternario esplicito.
3. **docs(release): doc sync** — CHANGELOG v1.22.3 aggiornato (sezione Tests + fix −0); README test count 907 → 933; HANDOFF aggiornato. 933 test, 0 errori.

### Sessione precedente — UX fixes post-code-review (v1.22.3)

1. **fix(ui): Tooltip component su checkbox HARDENED** (`0f22a79`) — `(?)` usava `title` nativo; sostituito con `<Tooltip>` come tutti gli altri tooltip del form.
2. **fix(initiative): Tactics roll dopo main dice** (`2dabf07`) — riga Tactics visibile solo dopo l'inserimento del tiro principale; risolve il bug per cui rollare Tactics prima ignorava l'Effect nel totale preview. Layout corretto con `ml-auto`.

### Sessione precedente — Dogfight/boarding RAW compliance (v1.22.2)

Code review completa su dogfight e boarding → 13 fix implementati in 5 fasi:

**Phase 1 — Production + data integrity (FIX-01…03):**

- FIX-01: `BoardingOutcomeModal` — sostituiti class interpolation dinamici con `OUTCOME_STYLES` lookup map (Tailwind v4 scan).
- FIX-02: Boarding double-initiation bloccata — guard in `startBoarding`, `ContextMenu`, `BoardingSetupModal`.
- FIX-03: `resolveBoarding` ora resetta `inBoarding` su tutti i partecipanti (non solo attacker/defender).

**Phase 2 — Game flow (FIX-04…08):**

- FIX-04: `canAdvancePhase` in HUD blocca NEXT PHASE se ci sono dogfight attivi.
- FIX-05: `advanceActor` salta navi con `inDogfight`.
- FIX-06: Danno hull-cut instradato tramite `applyBoardingCutDamage` (undo stack).
- FIX-07: Tumbling con check Pilot DEX + durata D3; `applyDefenderRotation`/`clearDefenderRotation`; countdown automatico in `buildNextRoundState`.
- FIX-08: Dogfight detection in basic mode tramite `detectDogfightGroupsBasic`.

**Phase 3 — RAW compliance (FIX-09):**

- FIX-09: DEX DM (−3/+3) aggiunto a `rollDogfightPilot`, `computeShipDMs`, `ShipCheckRow`, `checkResults`. Campo "PILOT DEX DM" in `ShipProfileForm` e `defaultProfiles`.

**Phase 4 — AttackModal integration (FIX-10/11):**

- FIX-10: Dogfight attack DM (+2/−2/0) pre-fill automatico in `useAttackSetup` + mostrato in DM Summary.
- FIX-11: Fixed weapons (barbette/bay) bloccate su tie; banner `⚠ Dogfight tie` in AttackModal.

**Phase 5 — Refactor (REF-01…03):**

- REF-01: `computeShipDMs`, `bestPilot`, `freeThrust`, `escapeCheckTotals` estratti da `DogfightRoundModal` a `utils/dogfight.js`.
- REF-02: `endDogfight` wrappato in `wh`.
- REF-03: Payload boarding modali usa `boardingId` invece di `boardingAttackerId + phase`.

**Doc sync parziale** — CHANGELOG v1.22.2, field-manual §14/§15, HelpScreen aggiornati. PDF non ancora rigenerato. **Da pushare.**

### Sessione precedente — BattleLog resizable + doc sync (v1.22.1)

1. **feat(ui): BattleLog resizable** (`7934eb1`) — drag handle in cima al pannello espanso; drag verso l'alto aumenta l'altezza (80 px min, 600 px max, default 160 px). `dragState` ref + `mousemove`/`mouseup` su `window`. Altezza mantenuta per la sessione; collapse/re-expand ripristina la dimensione precedente.

2. **Doc sync** — CHANGELOG v1.22.1 Added section; field-manual §12 e HelpScreen aggiornati con descrizione drag handle.

3. **Nota progettuale** — discusso JSON versioning: pianificata (non implementata) la feature di versione app nel JSON export + modale avviso file obsoleto. Nessun blocco del caricamento, solo warning. Salvato in memory `project-json-versioning.md`.

### Sessione precedente — Verifica Ion Power + doc RAW + bugfix basic mode (v1.22.1)

1. **Verifica Ion Power completa** — confermata implementazione al 100%: `computeIonThrustEffect`, `applyIonDamage`, `buildNextRoundState`, `addShip`, `ShipProfileForm` (MAX POWER / COMPUTER BW / HARDENED), `AttackModal IonDamageStep`, `ThrustModal`, `MissileImpactModal`, `useCanvasRenderer`, `useMapInteraction`, `ShipTooltip`, `BasicBattleView`, `ShipDetailModal`. `ionPenalty` rimosso ovunque. 907 test, 0 errori ESLint.

2. **Bugfix — Ion Power thrust cap mancante in basic mode** (`1d85a45`) — `BasicManoeuvreModal.availableThrust()` non chiamava `computeIonThrustEffect`: nave Ion-debuffata poteva allocare più thrust di quanto consentito dalla Power ridotta. Allineato a `ThrustModal`, `MissileImpactModal`, `battleStore`.

3. **Doc — Ion Cannon vs Ion Barbette RAW disambiguation** (`ae7dbf6`, `fd2b807`) — HG usa nomi e meccaniche diversi per le armi Ion a seconda del capitolo. Standard space combat (HG pp.29–30, 32–33): **Ion Cannon** / **Ion Cannon Bay** con meccanica Power-reduction. Fleet Combat (HG p.112): *Ion Barbette* / *Small·Medium·Large Ion Bay* con formula completamente diversa (effect-per-weapon × count ÷ Hull Points → Ion Damage table; nessun Power stat). Fleet Combat è **out of scope** per T&D. Tabella comparativa aggiunta in field-manual §9.10, note in CHANGELOG v1.22.1 e HelpScreen.

4. **Verifica I/O profili** — save/CRUD, export (`exportAll`), import (`importFromFile`, merge per id), export/import battle state: tutto corretto. No autosave by design (no persistence layer per spec). Nota: import profili skipa (non aggiorna) profili con id già esistente.

### Sessione precedente — Ion Power + Weapon Picker + Label Rename + ESLint (v1.22.0 → v1.22.1)

1. **Ion Weapons Power stat (v1.22.0)** — `maxPower`, `computerBandwidth`, `hardened` nei profili; `currentPower`/`currentBandwidth` nell'istanza; `computeIonThrustEffect`; `applyIonDamage` additiva; `buildNextRoundState` ripristina Power su `ionCurrent > 0` (BUG-001 fix). 25 nuovi test.

2. **Ion Cannon nel weapon picker** (`7d44fa6`) — rimosso `barbetteOnly: true`; Ion Cannon e Ion Cannon Bay S/M/L selezionabili da qualsiasi weapon slot. Mount type (barbette/bay) è regola RAW, non vincolo del picker.

3. **Rename Turret → Weapon** (`bb943ae`) — tutti i label UI: `Weapon {n}`, `W1`/`W2`…, `per-slot firing limit`, `All weapons fired`, `Gunner (W{n})`. Termini RAW invariati (`Gunner (turret)`, `Reload Turret`, `triple turret`).

4. **ESLint cleanup** (`75faa09`, `e671b0b`) — hook condizionali corretti in `ActionModal` e `DogfightNotificationModal`; import/var inutilizzati; eslint-disable stale; `phase` aggiunto ai deps canvas renderer (bugfix canvas); `pendingMissileImpacts` aggiunto ai deps HUD callback.

5. **Doc update + v1.22.1 bump** — CHANGELOG corretto (rimossa claim `barbetteOnly: true` errata), README, field-manual, HelpScreen, spec, HANDOFF sincronizzati.

### Sessione precedente — Reddit Bug Fixes + Point Defence Active Intercept (v1.21.0)

### Sessione precedente — CotI Bug Fix + Range Band Rings (v1.20.9)

1. **`fix(battle): append mid-battle ships to initiativeOrder`** (`8b2591d`) — navi piazzate dopo il roll initiative non ricevevano turni. `addShip` ora appende l'ID a `initiativeOrder` se non è vuoto.

2. **`feat(map): range band rings attorno alla nave selezionata`** (`fe0fd03`) + **`fix(map): visibilità migliorata`** (`1b7524c`) — selezionare una nave sul canvas vettoriale disegna 4 esagoni tratteggiati cyan (SHORT 2 / MEDIUM 15 / LONG 38 / VERY LONG 77 hex) con label su pill scuro. Nascosti durante thrust targeting. `drawRangeBandRings()` in `useCanvasRenderer.js`, Layer 2.

### Sessione precedente — CotI Bug Fixes (v1.20.8)

1. **`fix(critical): apply armour reduction when Armour system is hit`** (`3e0968d`) — tutti gli effetti critici Armour avevano `mechanic: 'descriptive'`, nessuna riduzione automatica. Aggiunti mechanic codes `armour_reduce_fixed/d3/xd` in `criticalHits.js`. Nuova action `reduceArmour` in `battleStore.js`. `AttackCriticalStep` in `AttackModal.jsx` gestisce il roll extra (D3 o XD) e applica la riduzione in armour del target. (CRB p.170)

2. **`fix(attack): allow multiple PD rolls — one per available laser turret`** (`6d517c2`) — dopo il primo roll PD, `pdResult !== null` nascondeva l'intera sezione di roll: le torrette rimanenti non potevano sparare. `handlePdRoll` resettava `pdTurretSlot` al turret corrente invece di `null`. Fix: mostrare il risultato E la sezione di roll insieme quando `pdTurrets.length > 0`; reset slot a `null` dopo ogni roll; `key` su DiceInput per forzare reset tra roll. (CRB p.173)

3. **`fix(ew): EW Counter Missile targets in-flight salvos in missiles array`** (`2938102`) — `applyMissileEW` cercava solo in `pendingMissileImpacts`; missili in volo in `missiles` array non erano targetabili. `ewAppliedThisRound` flag aggiunto ai missili al lancio e resettato in `buildNextRoundState`. `applyMissileEW` ora cerca entrambi gli array. ActionModal salvo selector mostra lista unificata con badge `⚡ impact` per i missili in arrivo nel round corrente. (CRB p.173)

4. **`fix(initiative): show roll breakdown in post-confirm view`** (`b0fd58c`) — il bonus Tactics appariva nel totale ma non era visibile, causando dubbi sulla correttezza del calcolo. `rollAllInitiative` salva `initiativeBreakdown: r.roll.breakdown` per ogni nave. `InitiativeModal` post-confirm mostra riga `2D:{roll} + Pilot:{n} + T{n}` con badge verde `Tac:{effect}` quando il Tactics effect è ≠ 0. (CRB p.160)

5. **`fix(thrust): pre-populate ThrustModal with last applied delta`** (`2bb05fe`) — `ThrustModal` usava `useState({q:0,r:0})` — ogni apertura resettava a zero. `addShip` inizializza `lastThrustDelta: {q:0,r:0}`. `applyShipThrust` salva `lastThrustDelta: {...delta}`. `ThrustModal` lazy-inizializza da `ship.lastThrustDelta`. (TC p.172)

6. **`fix(autosave): basicBandPool missing from IndexedDB snapshot`** (inline nella sessione) — `basicBandPool` era in undo/redo e JSON export/import ma non in `extractBattleSnapshot` né in `hasSignificantChange` di `useAutosave.js`. Tre righe aggiunte.

7. **`test(v1.20.8): add coverage for all bug fixes`** (`40c3435`) — 23 nuovi test in `criticalHits.test.js`, `battleStore.test.js`, `useAutosave.test.js`. Copertura: mechanic codes Armour Sev 1–6, `reduceArmour`, `applyMissileEW` in-flight + double-EW guard + pending impact, `ewAppliedThisRound` init/reset, `lastThrustDelta`, `initiativeBreakdown`, `basicBandPool` restore/snapshot.

### Sessione precedente — Basic Mode Fix (v1.20.7)

1. **`fix(basic): missile impact`** (`c946c92`) — `resolveMovement()` è no-op in basic mode, i missili non si muovevano mai. Aggiunto `advanceBasicMissileOneRound()` in battleStore: ogni round il missile brucia fino a 10 thrust di guida contro la tabella `RANGE_BAND_MOVE_COST` (Short 2, Medium 5, Long 10, Very Long 25, Distant 50), con carry-over eccesso tra bande. Impatto al raggiungimento di Adjacent → `pendingMissileImpacts`. `launchMissile` aggiunge `basicRangeBand` e `basicThrustAccumulated` in basic mode.

2. **`fix(basic): manoeuvre usa tabella costi RAW + accumulo multi-round`** (`dfd68a3`) — v1.20.2 aveva rimpiazzato la tabella con flat-1, errato per CRB p.166. Ripristinata la tabella corretta. Aggiunto `basicBandPool: Record<pairKey, number>` nello store: accumula thrust firmato (positivo = avvicinamento) attraverso round e navi; la banda avanza quando la soglia è superata; GM SET azzera il pool. Incluso in undo/redo, export/import, removeShip. Bottone mostra "ALLOCATE THRUST" se contributo parziale, "APPLY MANOEUVRE" se soglia raggiunta.

3. **`feat(basic): ETA missili su bento card`** (`5af786c`) — Righe "inbound" e "away" in `ShipBentoCard` mostrano `~Xr` stimato a impatto tramite simulazione `estimateRoundsToImpact`.

**Segnalazione CotI:** due bug basic mode confermati e fixati. Il reporter aveva lanciato 5 missili a Distant al round 1 e al round 11 non erano ancora impattati — esattamente confermato: Distant (50÷10=5r) + Very Long (25÷10=3r) + Long (10÷10=1r) + Medium (5÷10 + acc=1r) + Short (2÷10 + acc=1r) = ~11 round totali.

### Sessione precedente — Doc Audit + Rules Corrections (v1.20.5–v1.20.6)

1. **`fix(rules): missile Effect 0 floors multiplier at ×1`** (`2980185`) — CotI community ha correttamente identificato che Effect 0 è un colpo andato a segno, non un miss. `computeMissileImpactDamage` usa ora `max(1, min(effect, count))`. Nota "Effect×0 = 0 RAW" ritrattata. Test aggiornato.

### Sessione corrente — Doc Audit + Rules Corrections (v1.20.5)

1. **`fix(rules): Smart-loss ad Adjacent range`** (`8b36168`) — CRB p.162: missili a `rangeBand === 'Adjacent'` non ricevono DM+2 Smart. `hasSmartGuidance` calcolato al lancio (`launcherTL ≥ 9 && rangeBand !== 'Adjacent'`), salvato sul missile e nel `pendingMissileImpact`. `MissileImpactModal` legge dal flag (fallback `true`). Label mostra `TL< 9` o `Adjacent/Close range`. +2 test.

2. **`fix(rules): Overload Drive Difficult (10+), +1 fisso`** (`8e0f12f`) — CRB p.171: era Average (8+) + +Effect. Corretto a Difficult (10+), +1 Thrust per il round successivo. Avviso GM se Effect ≤ −6. Verificato assente da TC2024, HG2022, FAQ.

3. **`docs: Combattimento-Spaziale.md corretto`** (`946f8cb`) — EW skill `Electronics(comms)` (§8.3.1); formula missili completata (§8.5); nota scope T&D (§10).

4. **`chore(release): v1.20.5`** (`4c46305`).

**Audit doc completato** (v1.20.5): design doc boarding e dogfight allineati al codice (deviazioni minori documentate: `getBoardingDM`→`getContactDM`, `PassingAttackModal` non nel design doc, hull-cut progress local state).

### Sessione precedente — Bug Reports CotI + Rules Fixes (v1.20.3–v1.20.4)

1. **`fix(rules): sensor lock flat DM+2`** (`75677bc`) — CRB p.172 conferma flat +2, non +Effect. `applySensorLock` rimosso parametro `dmBonus`, `sensorLockDM: 2` fisso. Test aggiornati (3 casi).

2. **`fix(rules): reverse initiative Acceleration solo vectorial`** (commit precedente) — TC p.174 è specifico per vectorial. Gating `combatMode === 'vectorial'` in HUD, PhaseTracker, ContextMenu, advanceActor. Citazione CRB p.161 → TC p.174.

3. **`feat(rules): EW — Counter Missile`** (`b3e3b42`) — CRB p.173 COUNTERMEASURES implementata. Nuova crew action `missile_ew` (Difficult 10+, Electronics). Effect (min 1) rimuove missili da salvo selezionato. `ewAppliedThisRound` flag per-salvo, reset in `buildNextRoundState`. Salvo selector in ActionModal.

4. **`feat(rules): Smart DM gating TL ≥ 9`** (commit TL gating) — CRB p.79. `computeMissileAttackDM(count, hasSmart, evasivePilot)`. Profilo nave: `tl: 12` default. `MissileImpactModal` calcola `hasSmart = launcher.profile.tl >= 9`. ShipProfileForm: campo TECH LVL (7–16).

5. **`chore(release): v1.20.3`** (`6cbcf39`) e **`chore(release): v1.20.4`** (`b720ef6`).

**Confermato RAW (CRB p.173 + FAQ Aug 2024):** Effect×0 = 0 danni. Nessuna errata. Working as intended.

### Sessione precedente — Bug Reports CotI (v1.20.2)

1. **`fix(basic): flat cost 1 per band change in BasicManoeuvreModal`** (`4048424`) — `RANGE_BAND_MOVE_COST` usava distanze hex (`Very Long=25`, `Distant=50`) → pulsante APPLY MANOEUVRE sempre grigio per navi con thrust normale. Sostituito con costante `BAND_CHANGE_COST = 1`. Import rimosso da `battleStore.js`.

### Sessione precedente — Missile Impact RAW Fix (v1.20.1)

1. **`fix(missile): two-step impact resolution per CRB p.173`** (`6406e48`) — `MissileImpactModal.jsx` riscritto. Step 1: attack roll 2D6 + DM+1/missile + DM+2 Smart ± Evasive Action vs 8+; Effect < 0 → miss. Step 2: danno `max(0, 4D6 − armour) × min(Effect, count)`. Vecchia formula `max(0, count×4D6 − armour)` era sbagliata per RAW. Stato resettato tra salve consecutive via `useEffect([impact.id])`. Evasive Action spende 1 thrust dal target via `spendReactionThrust`, DM −Pilot applicato a questo roll.

2. **`test(missile): extract formulas + 15 unit tests`** (`53ca20e`) — `computeMissileAttackDM(count, evasivePilot)` e `computeMissileImpactDamage(roll, armour, effect, count)` estratte da modal a `combat.js`. Test: DM salvo, Smart trait, evasione, pilot alto → DM negativo; danno: caso normale, effect cappato da count, count cappato da effect, roll < armour, effect=0→0, torpedo, armour=0.

3. **`docs`** (`bbcb185`) — `doc/field-manual.md` §8.1 riscritto (step 1 attack roll + step 2 damage, Evasive Action, formula RAW). `HelpScreen.jsx` sincronizzato. `README.md` riga missile impact aggiornata.

### Sessione precedente — Weapons Expansion (v1.20.0)

1. **`feat(weapons): barbettes, Ion Cannon, Torpedo, Missile Barbette`** (weapons.js) — 11 nuove armi: Fusion Gun, Plasma Gun, Ion Cannon, Torpedo, Missile Barbette, Pulse/Beam/Particle/Fusion/Plasma/Railgun Barbette. Tutti i barbette hanno `damageMultiple: 3`. Ion Cannon: `traits: ['Ion']`, no hull damage. Torpedo: 6D, Smart trait. Missile Barbette: Smart trait, 25 munizioni.

2. **`feat(combat): AP trait, barbette multiplier, countMissileAmmoCapacity, countSandcasters, applyIonDamage, spendSandAmmo, getApValue`** — `effectiveArmour = max(0, armour − apReduction)`; `netDamage = max(0, roll + Effect − effectiveArmour) × damageMultiple`; `countMissileAmmoCapacity`: racks×12 + barbettes×25 + torpedoes×3; `countSandcasters`: sandcasters×20; `applyIonDamage(shipId, penalty, rounds)` in battleStore; `spendSandAmmo(shipId)` in battleStore; `buildNextRoundState` decrementa `ionRoundsLeft` e azzera `ionPenalty` quando raggiunge 0.

3. **`fix(attack): isMissileBarbette prop threading in AttackConfigStep`** — `isMissileBarbette` era una variabile calcolata in `AttackModal` usata dentro `AttackConfigStep` ma non passata come prop → dangling closure. Aggiunta come prop esplicita. Risolveva 3 test failure pre-esistenti.

4. **`fix(basic): countMissileRacks double-multiply in BasicBattleView`** — `countMissileRacks` è ora alias di `countMissileAmmoCapacity` (ritorna capacità totale); il codice moltiplicava ancora ×12 → doppio conteggio. Rimossa la moltiplicazione.

5. **`feat(ui): weapons expansion state in BasicBattleView, ShipDetailModal, ShipTooltip`** — ION NR badge (blu), riga status ion disruption (⚡ −N thrust / NR), riga sand canisters (🪨 N/max), sezione Ammunition in ShipDetailModal, torpedo separato da missili in ShipTooltip.

6. **`test(weapons): 106 nuovi test`** — `data/weapons.test.js` (nuovo): completezza catalogo, campi obbligatori, barbette ×3, Ion Cannon, Torpedo, Missile Barbette, AP cross-check via `getApValue`, missile maxRange=Special, DEFENSIVE_WEAPONS. `combat.test.js`: `getApValue` (8 casi), `countMissileAmmoCapacity` (8 casi), `countSandcasters` (6 casi). `battleStore.test.js`: `sandcaster ammo init` (3), `spendSandAmmo` (4), `missile ammo init barbette/torpedo` (3), `applyIonDamage` (4), `ion round decrement` (3), `spendReactionThrust + ionPenalty` (2). `BasicBattleView.test.jsx`: Missile Barbette ammo (1), Torpedo ammo (1), sand row (2), ION badge (2), ion status row (1).

7. **`docs + chore`** — `doc/field-manual.md` v1.20.0 (§3.1, §3.2, §9.6 rewrite, §9.8 tabella completa 17 armi, §9.10 nuovo, §16). `HelpScreen.jsx` sincronizzato. `CHANGELOG.md` entry v1.20.0. `package.json` 1.19.0→1.20.0. PDF da rigenerare con MD2FastPdf.

### Sessione precedente — WCAG AA + Emoji Icons (v1.19.0)

1. **`fix(a11y): WCAG AA contrast — definitive floor`** — tre passate: `disabled:opacity` → colori espliciti; `text-slate-500/600` → `text-slate-400`; `text-slate-700` → `text-slate-400`. Affected 28+ file JSX.
2. **`feat(ui): sci-fi emoji icon system`** — sostituiti tutti i glyph non-emoji con emoji tematiche in 26 file JSX e documentazione. ⚠→🚨, ⚔→⚔️, ✓→✅, ↺↻→🔄🌀, ⟲↷→↩️↪️, ⌂→🏠, ✦→✨, ▼▲→⬇⬆, ←→⬅️.

### Sessione precedente — Acceleration Phase Actor Order Fix (v1.18.1)

1. **`fix(acceleration): advanceActor uses reversed order in acceleration phase`** (`b3752ce`) — `advanceActor` iterava `initiativeOrder` in avanti, ma HUD e ContextMenu usano `[...initiativeOrder].reverse()` nella fase di accelerazione. Stessa fase, stesso indice, navi diverse: la nave distrutta appariva come attore corrente mentre la nave viva veniva saltata silenziosamente, lasciando solo NEXT PHASE disponibile. Fix: `advanceActor` legge `phase` dallo store e applica la stessa inversione.

### Sessione precedente — BasicBattleView Bento + Contrast + Manoeuvre fix (v1.18.0)

1. **`fix(a11y): WCAG AA contrast`** (`ee19143`) — testo secondario `text-slate-500`/`text-slate-600` sotto il rapporto 4.5:1 su sfondi scuri. Alzato a `text-slate-400` (label/secondario) in 32 file componenti. `text-slate-600` mantenuto solo per stati disabled/placeholder.
2. **`feat(tooltip): sensor-locked-by + inbound missiles`** (`030bcbd`) — `ShipTooltip.jsx` in modalità vettoriale ora mostra: "Sensor Lock → [nome]" con DM, "Locked by [nome]" se il sensore è puntato su questa nave, "⚡ N× missile inbound" se missili sono in volo verso di essa.
3. **`refactor(combat): countMissileRacks estratto a utils/combat.js`** (`e0dbe0f`) — funzione privata in `battleStore.js` spostata come named export; condivisa tra store e `BasicBattleView` senza dipendenza circolare.
4. **`feat(basic): ShipBentoCard sostituisce ShipCard`** (`b66ac42`) — layout a tre zone: Header (nome + badge), Hull (barra + hull/max + ini), Status (zona condizionale con sensor lock, locked-by, missili inbound per launcher, missili lanciati per target, torrette in ricarica, critical hits, ammo). Grid `1→2→3 colonne` responsiva.
5. **`test(basic): 10 test suite BasicBattleView`** (`d414d8e`) — coprono tutte le zone status, badge, ammo, caso senza status.
6. **`fix(autosave): rangeBands trigger`** (`5ccb8f0`) — `hasSignificantChange` in `useAutosave.js` non confrontava `rangeBands`; cambio di banda in basic mode non scriveva su IndexedDB. Aggiunto `prev.rangeBands !== next.rangeBands`.
7. **`refactor(basic-mode): manovra per-nave indipendente`** (`620dd2f`) — rimosso slider "target contribuisce thrust". Ogni nave spende solo il proprio thrust nel suo turno. `applyBasicMovement` semplificato: parametro `targetThrust` rimosso. Test bidirectionality rimosso.
8. **`docs(help): aggiornato HelpScreen §Manoeuvre`** (`930975b`) — spiega manovra per-nave, quando usare GM SET (navi piccole a Very Long), nota su costi alti per grandi navi.

### Sessione precedente — Canvas getState Fix (v1.17.2)

1. **`fix(canvas): read battle state via getState() in rAF loop`** (`652d93f`) — `shipsRef.current` era stale nella finestra tra `set()` Zustand (sincrono) e il commit React + `useLayoutEffect`. Il sensor lock ring persisteva sulla mappa anche dopo la distruzione della nave target perché il loop rAF leggeva lo stato vecchio. Fix: `useBattleStore.getState()` dentro `frame()` — stesso pattern già in uso in `useCanvasRenderer`. Rimossi `shipsRef`/`missilesRef` e i relativi `useLayoutEffect`.
2. **null guards in `renderOneshotEffect`** — `impact_burst`, `laser_ray`, `thrust_plume`, `critical_flash`, `missile_trail`, `missile_launch`, `chaff` ora controllano che hex/fromHex/toHex siano definiti prima di chiamare `hpx()`; eliminata TypeError su navi non ancora posizionate sulla mappa.

### Sessione precedente — Panel Modals + PAM Fixes (v1.17.1)

1. **`feat(ui): anchor all modals bottom-right as panel`** (`5c76d0f`) — `Modal.jsx` aggiunge `variant="panel"` come default; nessun backdrop, mappa sempre visibile e panbile. `PassingAttackModal` e `MissileImpactModal` ereditano automaticamente. `ABANDON SESSION` in HUD mantiene `variant="dialog"`.
2. **`fix(pam): remove effects-window delay`** (`6a06ca5`) — rimosso `EFFECTS_WINDOW_MS` + hiding logic; con panel non c'è backdrop che oscura il canvas. −2 test obsoleti (700 totali).
3. **`fix(battle-log): disable reopen button while any modal or impact is active`** (`8507cf2`) — ↩ diventa grigio/disabled quando `pendingMissileImpacts.length > 0` o `activeModal !== null`.
4. **`fix(pam): lock action buttons while another modal is open`** (`4c3c6ab`) — `actionsLocked = activeModal !== null`; previene doppio-fire quando i panel si sovrappongono.
5. **`fix(hud): abandon session modal uses variant=dialog`** (`f644d94`) — conferma distruttiva rimane centrata con backdrop.
6. **`docs: clarify Ships That Pass in the Night initiative order per TC p.177`** (`0e80908`) — field manual + HelpScreen: ordine iniziativa, secondo pulsante bloccato, nave distrutta non risponde.
7. **`chore(netlify): disable auto-deploy via ignore script`** (`e172b45`) — `netlify.toml` con `ignore = "exit 0"`; deploy solo manuale.

### Sessione precedente — Audio + Animation + Ghost Fixes + ChangelogScreen (v1.17.0)

1. **`fix(audio): add 10ms lookahead to all synth scheduling`** (`ee78794`) — `ctx.currentTime + 0.01` in tutti e 6 i synth di `audioSynth.js`; previene il drop silenzioso alla prima riproduzione quando `ctx.currentTime` è 0.
2. **`fix(audio): increase lookahead to 50ms and handle closed AudioContext`** (`0ee95c1`) — lookahead alzato a 50ms (sufficiente dopo `AudioContext.resume()`); guard per stato `'closed'` → ricrea context; `console.warn` in DEV su errori scheduling.
3. **`fix(passing-encounter): defer passingEncounters until after movement animation`** (`cfb26cc`) — passing encounter queue emessa nel `setTimeout(animDuration + 100ms)` già usato dai missile impact, evitando apertura modale durante l'animazione.
4. **`fix(attack): move ammoLeft after useAttackSetup — fixes TDZ crash on missile attack`** (`4cecdba`) — `ammoLeft` calcolato prima di `useAttackSetup` causava Temporal Dead Zone crash in `AttackModal`.
5. **`test(attack): add AttackModal missile rack tests; fix ammoLeft prop threading`** (`f30f65b`) — +4 test: `ammoLeft` threading, `AttackConfigStep` ammo prop, launch disabilitato a 0 ammo, colore ammo display. 702 test totali.
6. **`fix(movement): exclude destroyed ships from passing encounter + hide wreck overlays`** (`97b7a67`) — `resolveMovement` loop ora salta navi con `isDestroyed`; Layer 3 (ghost) e Layer 4 (vector arrows) in `useCanvasRenderer` saltano le navi distrutte.
7. **`fix(pam): defer passing encounter until missile impacts are resolved`** (`fbe6c82`) — `PassingAttackModal` si sopprime mentre `pendingMissileImpacts.length > 0`; auto-dismiss per encounter con navi distrutte.
8. **`feat(ui): add in-app ChangelogScreen with parsed CHANGELOG.md`** (`7dbf766`) — `ChangelogScreen.jsx`: import `?raw` a build time, parser `parseChangelog`, render con jump-nav sidebar e badge categoria; bottone `📋 CHANGELOG` in Dashboard + HelpScreen; screen `'changelog'` in `uiStore` e `App.jsx`.
9. **`fix(canvas): read ships/missiles from getState() in render to fix stale-closure animation`** (`3ebfdcf`) — `render` useCallback chiudeva su `ships`/`missiles` al momento della creazione; quando `startMovementAnimation` (uiStore) sparava prima del `battleStore.set()`, il rAF loop iniziava con posizioni pre-movement → `lerpHex(pre, pre, t) = pre` → token fermi. Fix: `useBattleStore.getState()` dentro `render`, stesso pattern di `movementAnimation`.

### Sessione precedente — Passing Encounter + Doc Fixes (v1.15.5)

1. **`fix(passing-encounter): hide modal 1.5s after attack resolves so effects are visible`** (`351ffc3`) — `PassingAttackModal` monitorava `activeModal`; quando transitava da `'attack'` a `null`, il modal si nascondeva per 1500ms via `hiding` state + `setTimeout`, poi riappariva con stato store invariato (firedA/firedB preservati). Stesso pattern del fix MissileImpactModal. +2 test (effects window hide/reappear). 694 test totali.
2. **`docs: update field manual + HelpScreen for v1.15.1–v1.15.4`** (`21aae8b`) — §8.1 aggiornato con 🎲 button, suono impatto, recovery ↩, badge HUD; §4.1 guard missile impact; durata animazione corretta (600ms→2s).

### Sessione corrente — Missile Impact Fixes (v1.15.1 → v1.15.4)

1. **`fix(missiles): defer impact modal via setTimeout`** (`eea2000`) — `MissileImpactModal` compariva durante l'animazione di movimento (cross-store tearing con `useSyncExternalStore`). Fix: `resolveMovement` rimuove `pendingMissileImpacts` dal `set()` sincrono; aggiunge via `setTimeout(animDuration + 100ms)`. Modale elimina guard `movementAnimation` e import `useUiStore`. Test aggiornato con fake timers. 692 test (invariato).
2. **`fix(missiles): keep impacted missiles alive during animation; emit impact sound`** (`ff2ecea`) — i missili impattati venivano rimossi dal `set()` sincrono: il token spariva istantaneamente e nessun suono veniva emesso. Fix: missili impattati inclusi nello store insieme ai sopravvissuti durante l'animazione; il `setTimeout` li rimuove, mostra la modale e chiama `emitEffect('impact_burst')` per ogni salvo. Import `emitEffect` aggiunto a `battleStore.js`. 692 test (invariato).
3. **`feat(missiles): add in-app dice roll button to MissileImpactModal`** (`f6f744f`) — pulsante 🎲 affianco al campo danno; chiama `rollDice(count × 4, 6)` e popola il totale. Input manuale rimane per override con dadi fisici. 692 test (invariato).
4. **`feat(missiles): impact recovery from log + phase advance block`** — log entry impatto include `details.recoverable + impact`; pulsante ↩ amber nel battle log ri-accoda l'impatto via `reopenMissileImpact`; `canAdvancePhase` bloccato se `pendingMissileImpacts.length > 0` con messaggio specifico; badge `⚡ N impacts unresolved` pulsante nell'HUD. 692 test (invariato).

### Sessione precedente — Missile Impact + Animation (v1.15.0)

1. **`feat(missiles): detect impact when salvo reaches target hex`** (`ed214bd`) — `pendingMissileImpacts: []` in store; in `resolveMovement` post-movement hex check (missile pos == target pos); impacted missiles rimossi dall'array attivo e accodati in `pendingMissileImpacts`; log entry per impatto; `dismissMissileImpact(id)` action; test guidance refactored per nuovo comportamento.
2. **`feat(missiles): add MissileImpactModal`** (`6f9a607`) — modal self-contained (pattern PassingAttackModal): mostra launcher/target/salvo count, input danno totale, armour da profilo, net damage live, APPLY DAMAGE / MISS DISMISS; auto-dismiss se target rimosso.
3. **`feat(app): mount MissileImpactModal`** (`e13cc37`) — `<MissileImpactModal />` nel layer overlay accanto a `<PassingAttackModal />`.
4. **`fix(animation): increase movement animation duration 600ms → 2000ms`** (`4e8cbd5`) — `MOVEMENT_ANIM_DURATION_MS` in `uiStore.js`.

### Sessione precedente — Rubber-band Thrust Targeting (v1.14.0)

1. **`feat(hex): add computeClampedDelta`** (`03444e7`) — funzione pura in `hex.js`; calcola delta clamped da `shipPos` verso `targetHex` entro `thrustAvailable`; while-loop di correzione post-round. +4 test.
2. **`feat(uiStore): thrustTargeting state`** (`ccde095`) — `thrustTargeting: { shipId } | null`; `startThrustTargeting` / `cancelThrustTargeting`; `'thrust'` rimosso da `ModalId` typedef. +2 test.
3. **`feat(thrust-targeting): canvas rubber-band`** (`0ed79f4`) — `useMapInteraction` accetta `mouseHexRef`; `onMouseMove` aggiorna hex in targeting mode; `onClick` conferma delta via `applyShipThrust` + `emitEffect`; `BattleMap` crea `mouseHexRef` + ESC keydown; `useCanvasRenderer` Layer 3b `drawThrustTargeting` (linea tratteggiata, dot, ghost, linea inerziale, badge cost/max); ghost default soppresso per la nave in targeting; `ContextMenu` chiama `startThrustTargeting`; `App.jsx` rimuove import/entry `ThrustModal`.
4. **`docs: mark ThrustModal unused`** (`403af7d`) — README nota `⚠ UNUSED`.

### Sessione precedente — Phase Guards + UI Fixes (v1.13.0 / v1.13.1)

### Due sessioni fa — In-App Testing Bugfixes (v1.12.2)

1. **`fix(PassingAttackModal): allow both ships to fire in a passing encounter`** (`91a071f`) — `firedA`/`firedB` flags; `markPassingEncounterFired` store action; auto-dismiss solo su entrambi fired; pulsante `✓ FIRED` disabilitato. +2 test.
2. **`fix(audio): await ctx.resume() before scheduling sounds`** (`62b47ea`) — subscriber async; `await ctx.resume()` prima di `playEffectSound`; previene silent-drop su browser autoplay suspension (~30 s).
3. **`fix(missiles): set MISSILE_GUIDANCE_THRUST to 10 per MgT2e CRB p.162`** (`2200e7f`) — corretto da 3 a 10; allineato a RAW (missile standard Thrust 10). Test guidance aggiornato (target q:20).
4. **`fix(undo): include rangeBands in pushHistory snapshots`** (`c6db4f0`) — `rangeBands` mancava dai 3 siti di snapshot; undo in basic mode ripristinava il thrust ma lasciava le range band invariate. +1 test.

### Sessione corrente — Token Shapes + Missile Tooltip + UI Fixes (v1.13.0)

1. **`feat(tokenShapes): add 6 ship silhouettes with per-placement selector in AddShipModal`** (`391462f`) — `shipTokenShapes.js`: 6 tracers (delta, needle, freighter, gunship, cruiser, capital); `SHIP_SHAPES` map + `getShapeTracer`; `AddShipModal`: griglia 6-colonne con mini-canvas preview live, `tokenShape` state per-instance, salvato in `ship.profile.tokenShape`.
2. **`feat(tokenShapes): add per-shape bridge/cockpit details for all 6 silhouettes`** (`aa9cf54`) — 5 nuove funzioni detail (capital già esisteva): `drawDeltaDetail`, `drawNeedleDetail`, `drawFreighterDetail`, `drawGunshipDetail`, `drawCruiserDetail`; `SHIP_DETAILS` map + `getDetailDrawer`; chiamate da `drawShipToken` dopo fill+stroke.
3. **`feat(missiles): hover tooltip with launcher/target/thrust + larger token radius`** (`d24c28b`) — `MISSILE_RADIUS` 8 → 11; `useMissileHover` hook (150 ms debounce); `MissileTooltip` component (portal, flip logic, thrust bar cyan→yellow→red); `hoveredMissile` state + setters in `uiStore`; wired in `BattleMap`.
4. **`fix(effects): pin effects canvas to z-index 1 to guarantee render above ship tokens`** (`f5f9b7d`) — `effectsCanvasRef` ottiene `style={{ zIndex: 1 }}`; risolve `impact_burst`/`critical_flash`/`missile_launch`/`evasive_aura` che apparivano sotto i token nave.
5. **`feat(footer): add Mongoose Publishing link to legal footer`** (`36edee6`) — testo "Mongoose Publishing" nel footer diventa `<a href="https://www.mongoosepublishing.com/" target="_blank">`.
6. **`fix(ui): narrow battle log to left panel + restore footer border`** → poi **`fix(ui): battle log width 1/3 of viewport`** (`d384a5a`) — `BattleLog` da `left-0 right-0` a `left-0 w-1/3`; footer `border-t border-slate-800` ripristinato.
7. **`fix(hud): add phase advance guards`** (`df6210c`) — `NEXT PHASE ⟶` bloccato in setup (nessuna nave), acceleration/attack/actions (non tutti gli attori hanno agito); amber warning su click bloccato; `cursor-not-allowed`; auto-clear warning quando condizione soddisfatta. +3 test.
8. **`fix(hud): block phase advance in initiative until initiative is rolled`** (`1713424`) — fase `initiative` non coperta dai guard iniziali: `canAdvancePhase` ora include `if (phase === 'initiative') return initiativeOrder.length > 0`; blocco con messaggio `Roll initiative before advancing.` +1 test.

---

## Riferimenti utili

- `CLAUDE.md` — regole di progetto, stack, struttura
- `doc/field-manual.md` — manuale di gioco (italiano)
- `doc/obstacles-system-design.md` — spec completa sistema ostacoli (implementato, v1.24.0+); §14 interazione dogfight
- `doc/conflict-resolution-implementation.md` — piano implementativo fix A/B/C/D; D (BoardingPanel) ancora da fare
- `src/store/battleStore.js` — `isDestroyed`, `applyDamage()`, `advanceActor()`, `computeMissileGuidance()`, `startDogfight` (guard inBoarding)
- `src/components/map/useDogfightDetection.js` — `detectDogfightGroups` (esclude `inBoarding` e `inDogfight`)
- `src/store/uiStore.js` — `movementAnimation`, `audioEnabled`, `toggleAudio`
- `src/utils/audioSynth.js` — sintesi suoni (laser, impact, critical, missile, thrust)
- `src/hooks/useAudioEngine.js` — AudioContext singleton, subscriber effectQueue
- `src/utils/effectQueue.js` — `emitEffect`, `drainEffects`, `subscribeEffects`
- `src/components/ui/ContextMenu.jsx` — `MenuItemDisabled`, logica blocco azioni
- `src/components/map/tokenRenderers.js` — rendering wreck semitrasparente + badge ☠
