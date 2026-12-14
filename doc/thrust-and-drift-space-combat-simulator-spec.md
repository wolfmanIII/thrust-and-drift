# Thrust & Drift - Space Combat Simulator — Documento di Specifica

> Specifica completa per lo sviluppo con Claude Code.
> Sistema di riferimento: Mongoose Traveller 2e — Core Rulebook + Combattimento Spaziale Vettoriale (Traveller Companion Update 2024, pp.169–186)

---

## 1. Panoramica del Progetto

### 1.1 Descrizione

Applicazione web locale per la gestione di battaglie spaziali nel gioco di ruolo Traveller (Mongoose 2e). Funziona come un **VTT lite** (Virtual Tabletop) pensato per sessioni in presenza con schermo condiviso: il Game Master opera l'interfaccia, muove le navi degli NPC e quelle dei giocatori su loro indicazione.

Il simulatore implementa le **regole base di combattimento spaziale** del Core Rulebook integrate con il **sistema di combattimento vettoriale** del Traveller Companion, che sostituisce le semplici bande di distanza con una mappa fisica e vettori di velocità persistenti.

### 1.2 Principi di Design

- **Mappa dominante:** l'area di combattimento occupa ~90% dello schermo
- **UI minimale:** nessun pannello fisso ingombrante; tutto accessibile tramite menu contestuali (tasto destro) e modali
- **Completamente locale:** nessun backend, nessuna rete, nessun account
- **Guidato ma non rigido:** il sistema guida le fasi del round ma il GM può intervenire liberamente

---

## 2. Stack Tecnologico

| Layer | Tecnologia | Motivazione |
| --- | --- | --- |
| Framework | **React 19 + Vite 8** | Component UI + build tool moderno |
| Rendering mappa | **Canvas API** (nativo) | Performance, controllo totale, pan/zoom fluido |
| Gestione stato | **Zustand 5** | Leggero, scalabile, ideale per stato di gioco complesso |
| Styling | **Tailwind CSS v4** | UI pulita, dark mode, `@theme` tokens in CSS — nessun `tailwind.config.js` |
| Matematica hex | **Custom (utils/hex.js)** | ~30 righe, zero dipendenze esterne |
| File I/O | **Browser File API** | Import/export JSON nativo, zero dipendenze |

### 2.1 Dipendenze

```json
{
  "dependencies": {
    "react": "^19.x",
    "react-dom": "^19.x",
    "zustand": "^5.x",
    "uuid": "^14.x"
  },
  "devDependencies": {
    "vite": "^8.x",
    "@vitejs/plugin-react": "^6.x",
    "@tailwindcss/vite": "^4.x",
    "tailwindcss": "^4.x",
    "eslint": "^10.x",
    "eslint-plugin-react-hooks": "^7.x",
    "eslint-plugin-react-refresh": "^0.5.x",
    "vitest": "^4.x",
    "@vitest/coverage-v8": "^4.x",
    "@testing-library/react": "^16.x",
    "@testing-library/user-event": "^14.x",
    "@testing-library/jest-dom": "^6.x",
    "jsdom": "^29.x",
    "fake-indexeddb": "^6.x"
  }
}
```

---

## 3. Struttura del Progetto

```text
thrust-and-drift/
├── index.html
├── vite.config.js            ← Tailwind v4 via @tailwindcss/vite plugin + Vitest config
├── eslint.config.js
├── public/
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css              ← Tailwind directives + @theme tokens
    ├── App.css                ← Global styles (logo shimmer animation, ecc.)
    ├── test-setup.js          ← Vitest setup: @testing-library/jest-dom
    ├── components/
    │   ├── dashboard/
    │   │   ├── Dashboard.jsx          ← Pre-battle lobby (layout 2 colonne)
    │   │   ├── CatalogPanel.jsx       ← Catalogo HG 2022 (sola lettura, filtri)
    │   │   └── useProfileImport.js    ← Hook import profili da file
    │   ├── help/
    │   │   └── HelpScreen.jsx         ← Field manual integrato (TOC sidebar + download PDF)
    │   ├── map/
    │   │   ├── BattleMap.jsx          ← Canvas principale (modalità vettoriale)
    │   │   ├── BasicBattleView.jsx    ← Vista semplificata (modalità base) — bento card per nave
    │   │   ├── BasicBattleView.test.jsx ← 10 test suite bento card (badge, status zone, ammo, sensors)
    │   │   ├── useCanvasRenderer.js   ← Hook rendering hex + token
    │   │   ├── useMapInteraction.js   ← Hook pan, zoom, click, right-click
    │   │   ├── useShipHover.js        ← Hook hover detection + timer 200ms
    │   │   ├── useDogfightDetection.js← Hook rilevamento dogfight post-movement
    │   │   ├── ShipTooltip.jsx        ← Pannello tooltip nave (React portal)
    │   │   ├── tokenRenderers.js      ← Funzioni draw per navi e missili
    │   │   ├── effectRenderers.js     ← Funzioni draw effetti canvas (laser, burst, plume…)
    │   │   ├── useCanvasEffects.js    ← Hook loop rAF effetti canvas
    │   │   └── hidpiCanvas.js         ← Backing store × devicePixelRatio, condiviso dai due hook canvas
    │   ├── modals/
    │   │   ├── Modal.jsx              ← Wrapper modale generico
    │   │   ├── ShipProfileModal.jsx   ← Crea/modifica profilo nave
    │   │   ├── AddShipModal.jsx       ← Aggiunge nave alla battaglia con scelta fazione/colore
    │   │   ├── ThrustModal.jsx        ← Applica Thrust con preview mappa
    │   │   ├── AttackModal.jsx        ← Risolve attacco 4 step + pannello Reactions (CRB p.171)
    │   │   ├── ShipDetailModal.jsx    ← Scheda completa nave (read-only in battaglia)
    │   │   ├── ActionModal.jsx        ← Azioni fase Actions per membro equipaggio
    │   │   ├── InitiativeModal.jsx    ← Tiro iniziativa inizio round
    │   │   ├── LegendModal.jsx        ← Riferimento visivo token, armi, effetti
    │   │   ├── CrewAssignmentModal.jsx← Assegna membri equipaggio ai ruoli (Pilot, Gunner T1…)
    │   │   ├── BasicManoeuvreModal.jsx       ← Manovra base mode: avvicina/allontana + costo thrust
    │   │   ├── PassingAttackModal.jsx ← Finestra di fuoco "ships that pass in the night"
    │   │   ├── DogfightNotificationModal.jsx ← Intent engagement + check inseguimento
    │   │   ├── DogfightRoundModal.jsx        ← Micro-round dogfight (fuga + Pilot check)
    │   │   ├── BoardingSetupModal.jsx        ← Selezione bersaglio + avvio abbordaggio
    │   │   ├── BoardingContactModal.jsx      ← Fase 2: metodo ingresso, hull-cut, modificatori
    │   │   ├── BoarderCanisterPanel.jsx      ← Sandcaster (Sand/Pebble) contro la squadra in avvicinamento
    │   │   ├── BoardingRosterPanel.jsx       ← Roster definiti dal GM: aggiunta/modifica/ordine, danno, perdite
    │   │   ├── BoarderForm.jsx               ← Aggiunta boarder (preset esperienza + armatura)
    │   │   ├── BoarderDamageForm.jsx         ← Inserimento colpo su un boarder (Damage, AP, Effect)
    │   │   ├── useBoarderForm.js             ← Hook: stato e validazione del form boarder
    │   │   ├── useConflictTargeting.js       ← Hook: bersagli di stacking e colpi mancati dai roster
    │   │   ├── BoardingConflictModal.jsx     ← Fase 3: obiettivi, stacking, missed-shot, bersagli
    │   │   ├── BoardingOutcomeModal.jsx      ← Fase 4: esito, superstiti, trasferimento fazione
    │   │   └── useAttackSetup.js             ← Hook derivazione DM attacco
    │   ├── ui/
    │   │   ├── ContextMenu.jsx        ← Menu tasto destro (phase-gated + initiative order)
    │   │   ├── HUD.jsx                ← Overlay minimo + undo/redo + modale conferma uscita
    │   │   ├── BattleLog.jsx          ← Log eventi collassabile
    │   │   ├── PhaseTracker.jsx       ← Indicatore fase e ordine iniziativa
    │   │   ├── Tooltip.jsx            ← Tooltip via React portal
    │   │   ├── ErrorBoundary.jsx      ← Error boundary globale con UI recovery
    │   │   └── LegalFooter.jsx        ← Footer fisso disclaimer Mongoose Publishing
    │   └── forms/
    │       ├── ShipProfileForm.jsx    ← Form completo profilo nave
    │       └── DiceInput.jsx          ← Input manuale 2D6 per dadi fisici giocatori
    ├── hooks/
    │   ├── useAutosave.js             ← Autosave IndexedDB + restore al mount
    │   └── useAudioEngine.js          ← Singleton AudioContext, subscriber effectQueue, rispetta audioEnabled
    ├── store/
    │   ├── profilesStore.js           ← Profili nave (CRUD + import/export)
    │   ├── battleStore.js             ← Stato battaglia corrente (undo/redo inclusi)
    │   └── uiStore.js                 ← Stato UI (modal aperto, nave selezionata, ecc.)
    ├── utils/
    │   ├── hex.js                     ← Matematica esagonale (flat-top)
    │   ├── combat.js                  ← Calcoli combattimento (DM, danni, range band)
    │   ├── crew.js                    ← Helper equipaggio array (getCrewSkill, getEffectiveSkill, getAssignedSkill, buildDefaultAssignments, migrateCrew, blankCrewMember)
    │   ├── boarding.js                ← Logica abbordaggio (metodi ingresso, resilienza, stacking, danno canister)
    │   ├── boarders.js                ← Modello boarder: danno personale (CR p.77), stato, bersagli stack, perdite
    │   ├── dogfight.js                ← Logica dogfight (tonnage DM, Pilot check, fuga)
    │   ├── effectQueue.js             ← Coda effetti canvas (emitEffect, drainEffects, subscribeEffects)
    │   ├── audioSynth.js              ← Sintesi procedurale Web Audio API (laser, impact, critical, missile, thrust)
    │   ├── io.js                      ← Import/export JSON via File API (parseBattleFile)
    │   ├── dice.js                    ← Lancio dadi e formattazione risultati
    │   └── db.js                      ← Wrapper IndexedDB (openDB, dbGet, dbPut, dbDelete)
    └── data/
        ├── weapons.js                 ← Tabelle armi, tratti, danni, maxRange
        ├── rangeBands.js              ← Soglie bande di distanza
        ├── criticalHits.js            ← Location table + effect table (11 sistemi × 6 severità)
        ├── crewActions.js             ← Definizioni azioni equipaggio fase Actions
        ├── factions.js                ← Fazioni disponibili
        ├── shipCatalog.js             ← Catalogo ufficiale navi HG 2022 (sola lettura)
        ├── boarderPresets.js          ← Preset esperienza NPC (CR p.92–93) e armature personali (CR p.100)
        └── defaultProfiles.js         ← Profili nave preimpostati (Scout, Free Trader, ecc.)
```

### 3.1 Test

Suite Vitest collocata accanto ai file sorgente (`*.test.js` / `*.test.jsx`):

| File | Coverage |
| ---- | -------- |
| `utils/hex.test.js` | `hex.js` — coordinate, distanza, pixel↔hex, range band |
| `utils/combat.test.js` | `combat.js` — DM, danni, iniziativa, attacco, getApValue, countMissileAmmoCapacity, countTorpedoAmmoCapacity, countSandcasters, computeMissileAttackDM, computeMissileImpactDamage, computeIonThrustEffect |
| `utils/boarding.test.js` | `boarding.js` — risoluzione, DM, canister (`BOARDER_CANISTERS`, check, danno) |
| `utils/boarders.test.js` | `boarders.js` — createBoarder, danno personale (Protection, AP, Effect 6+, overflow END→STR/DEX, stato), stacking, colpi mancati, perdite/morale, `getParties`, `mergeBoarderPatch`, `countByStatus` |
| `data/boarderPresets.test.js` | `boarderPresets.js` — tabella armature CR p.100, bonus esperienza CR p.92–93 |
| `utils/dice.test.js` | `dice.js` — rollDice, formatDiceResults, formatCheckResult |
| `utils/crew.test.js` | `crew.js` — getCrewSkill, getEffectiveSkill, getAssignedSkill, buildDefaultAssignments, migrateCrew, blankCrewMember |
| `data/weapons.test.js` | `weapons.js` — completezza catalogo WEAPON_IDS, campi obbligatori per ogni arma, barbette damageMultiple=3, turret damageMultiple=1, Ion Cannon (barbette, bayOnly, damageMultiple, ignoresArmour), bay variants S/M/L, Torpedo, Missile Barbette, AP cross-check, missile maxRange=Special, DEFENSIVE_WEAPONS |
| `store/battleStore.test.js` | battleStore — tutte le azioni, export/import, sandcaster ammo init, spendSandAmmo, missile ammo init (barbette/torpedo), applyIonDamage (Power/bandwidth stacking, hardened guard), ion Power round restore, spendReactionThrust+Ion Power |
| `store/profilesStore.test.js` | profilesStore — CRUD, import/export |
| `store/uiStore.test.js` | uiStore — screen, modal, selection, contextMenu |
| `components/map/BasicBattleView.test.jsx` | BasicBattleView — bento card (badge, status zone, ammo Rack/Barbette/Torpedo, sandcaster, ION badge, ion status row) |
| `components/ui/Tooltip.test.jsx` | Tooltip — show/hide, portal, posizione |
| `components/ui/HUD.test.jsx` | HUD — round/fase, controllo attore |
| `components/ui/BattleLog.test.jsx` | BattleLog — entries, collapse, clear |
| `components/ui/ContextMenu.test.jsx` | ContextMenu — tutti i tipi, outside click |
| `components/ui/ErrorBoundary.test.jsx` | ErrorBoundary — render normale, catch errore, reload |
| `hooks/useAutosave.test.js` | useAutosave — restore mount, autosave su cambio significativo |
| `utils/db.test.js` | db.js — dbGet/dbPut/dbDelete, store isolati, fake-indexeddb |
| `utils/io.test.js` | io.js — importProfiles, importBattle: file valido, JSON malformato, tipo errato, campi mancanti, file.text() rejection |

```bash
npm test               # esegui tutti i test
npm run test:watch     # watch mode
npx vitest --coverage  # report copertura (v8)
```

---

## 4. Modelli Dati

### 4.1 Profilo Nave (ShipProfile)

Dati statici che descrivono la nave. Salvati e caricati come JSON.

```typescript
interface ShipProfile {
  // Metadati
  id: string                    // UUID generato automaticamente
  createdAt: string             // ISO timestamp
  
  // IDENTITÀ — solo name obbligatorio
  name: string                  // ★ OBBLIGATORIO
  shipClass?: string            // es. "Free Trader", "Scout/Courier"
  description?: string
  cost?: number                 // in MCr

  // STRUTTURA — hull, armor, thrust obbligatori
  tonnage?: number
  hull: number                  // ★ Hull points massimi
  armor: number                 // ★ Valore armatura (0 se non corazzata)

  // PROPULSIONE — thrust obbligatorio
  thrust: number                // ★ Rating M-Drive
  jump?: number                 // Rating J-Drive (0 se assente)
  powerPlant?: number           // Rating generatore

  // ARMI
  turrets?: TurretSlot[]
  bays?: BaySlot[]

  // ELETTRONICA
  computer?: number             // Computer/bis rating
  sensors?: "Civilian" | "Military" | "Advanced"
  software?: string[]           // es. ["Fire Control/1", "Auto-Repair/1"]

  // EQUIPAGGIO — array di membri nominati con skill multiple per membro
  // Retrocompatibile: getCrewSkill() gestisce anche il vecchio formato {pilot:N,...}
  crew: CrewMember[]

interface CrewMember {
  id: string                    // UUID membro
  name: string                  // Nome del membro (es. "Zhukov", "Chief Engineer")
  skills: {
    pilot?: number              // Skill level Pilot (0–5)
    captain?: number            // Skill level Tactics(naval) (0–5)
    engineer?: number           // Skill level Engineer (0–5)
    gunner?: number             // Skill level Gunner (0–5)
    sensors?: number            // Skill level Electronics(sensors) (0–5)
  }
}

  // LOGISTICA
  fuel?: number                 // Tonnellate carburante
  cargo?: number                // Tonnellate carico
  passengers?: number
}

interface TurretSlot {
  slot: number                  // 1, 2, 3...
  weapons: WeaponType[]         // Max 3 armi per torretta
}

interface BaySlot {
  type: string                  // "Missile Bay", "Particle Bay", ecc.
  size: 50 | 100
}

type WeaponType =
  // Turret weapons
  | "Pulse Laser"
  | "Beam Laser"
  | "Missile Rack"
  | "Sandcaster"
  | "Particle Beam"
  | "Railgun"
  | "Fusion Gun"      // HG p.28 — AP —, Radiation
  | "Plasma Gun"      // HG p.28
  // Barbette weapons (damageMultiple: 3 — HG p.29)
  | "Ion Cannon"                // HG p.30 — barbette mount, 2D×10 Power damage; ignores armour
  | "Pulse Laser Barbette"
  | "Beam Laser Barbette"
  | "Particle Barbette"         // Radiation
  | "Fusion Barbette"           // AP 3, Radiation
  | "Plasma Barbette"           // AP 2
  | "Railgun Barbette"          // AP 5
  // Bay weapons (bayOnly: true)
  | "Ion Cannon Bay (Small)"    // HG p.32 — 6D×10 Power, Medium
  | "Ion Cannon Bay (Medium)"   // HG p.33 — 8D×20 Power, Medium
  | "Ion Cannon Bay (Large)"    // HG p.33 — 10D×100 Power, Long
  // Launcher weapons
  | "Missile Barbette"          // HG p.29–30 — RAW fixed 5-missile salvo, 25 total; UI offers 1–5 stepper (house rule, v2.7.0)
  | "Torpedo"                   // HG p.30–31 — 6D, 3 total, Smart trait
```

### 4.2 Istanza Nave in Battaglia (ShipInstance)

Stato dinamico durante la battaglia. Non viene salvato nel file dei profili.

```typescript
interface ShipInstance {
  id: string                    // UUID istanza (diverso dal profilo)
  profileId: string             // Riferimento al profilo
  profile: ShipProfile          // Copia del profilo al momento dell'aggiunta
  faction: "players" | "npc" | "neutral"
  color: string                 // Colore token (hex CSS)

  // POSIZIONE E MOVIMENTO
  position: HexCoord            // Posizione sulla griglia { q, r }
  vector: HexCoord              // Vettore corrente { q, r }

  // STATO COMBATTIMENTO
  hullCurrent: number           // Hull points rimanenti
  thrustUsedThisRound: number   // Thrust già speso nel round corrente
  thrustBonusThisRound: number  // Thrust extra da Overload Drive (reset ogni round)
  criticalHits: CriticalHit[]

  // STATO ROUND
  initiative: number            // Valore iniziativa estratto
  initiativeBonusNextRound: number // Bonus iniziativa da azione Captain (reset dopo uso)
  hasActedThisPhase: boolean    // Ha già agito nella fase corrente
  evasiveThrust: number         // Thrust riservato per evasione
  turretsNeedingReload: number  // Numero torrette che richiedono ricarica (Missile Rack)

  // GUERRA ELETTRONICA
  sensorLockOn: string | null   // id nave su cui ha sensor lock attivo
  sensorLockedBy: string | null // id nave che ha sensor lock su di essa
  sensorLockDM: number          // DM attacco bonus da sensor lock (effetto del tiro)

  // ION WEAPONS — HG p.30–33, FAQ HG 2022 p.1
  basePower: number             // Snapshot maxPower al momento addShip (per ripristino)
  currentPower: number          // Power corrente; ridotto da colpi Ion; ripristinato su scadenza ionRoundsLeft
  ionPowerReduction: number     // Riduzione cumulativa Power da colpi Ion attivi
  ionRoundsLeft: number         // Round rimanenti con riduzione attiva; decrementato da buildNextRoundState
  baseBandwidth: number         // Snapshot computerBandwidth al momento addShip
  currentBandwidth: number      // Bandwidth corrente; mirror di currentPower (stessa riduzione)
  bandwidthReduction: number    // Riduzione cumulativa bandwidth da colpi Ion attivi
  hardened: boolean             // true = immune a Ion weapons (/fib computers)

  // MUNIZIONI
  missileAmmoTotal: number      // Missili rimanenti (Missile Rack + Missile Barbette — non include siluri)
                                // max = countMissileAmmoCapacity(profile): racks×12 + barbettes×25
  torpedoAmmoTotal: number      // Siluri rimanenti (Torpedo Barbette — pool separato dai missili)
                                // max = countTorpedoAmmoCapacity(profile): torpedo_barbettes×3
  sandAmmoTotal: number         // Canister sandcaster rimanenti; max = countSandcasters(profile): sandcasters×20

  // STATO DISTRUZIONE / MANOVRE SPECIALI
  isDestroyed: boolean          // Hull ≤ 0 → true; blocca tutte le azioni; token semitrasparente + ☠
  inDogfight: string | null     // id gruppo dogfight attivo; null se in combattimento normale
  inBoarding: string | null     // id boarding attivo; null se non in abbordaggio
  thrustPenalty: number         // Penalità thrust da M-Drive critical (Sev 2–4: −1/round; Sev 5–6: thrust→0)

  // MISSILI
  // I missili sono token separati (vedi MissileToken)
}

interface HexCoord {
  q: number
  r: number
}

interface CriticalHit {
  system: CriticalSystem
  severity: number              // 1, 2, 3...
  repairRoundsApplied: number   // DM cumulativo riparazione
}

type CriticalSystem =
  | "M-Drive"
  | "J-Drive"
  | "Power Plant"
  | "Fuel"
  | "Sensors"
  | "Weapons"
  | "Bridge"
  | "Hull"
  | "Crew"
```

### 4.3 Token Missile (MissileToken)

```typescript
interface MissileToken {
  id: string
  launchedBy: string            // id ShipInstance lanciante
  target: string                // id ShipInstance bersaglio
  count: number                 // Numero missili nel salvo
  position: HexCoord
  vector: HexCoord              // Vettore corrente del salvo
  thrustRemaining: number       // Thrust rimanente (parte da 10)
  type: "Standard" | "Smart" | "Torpedo"
  // "Standard" = Missile Rack salvo
  // "Smart"    = Missile Barbette salvo (1–5 stepper; RAW fixed 5)
  // "Torpedo"  = Torpedo salvo (red token; 6D per torpedo)
}
```

### 4.4 Stato Battaglia (BattleState)

```typescript
interface BattleState {
  id: string
  name: string                  // Nome opzionale dello scenario
  round: number                 // Round corrente (parte da 1)
  phase: BattlePhase
  combatMode: 'vectorial' | 'basic'  // 'vectorial' = hex map + vettori; 'basic' = range band per coppia
  initiativeOrder: string[]     // Array di id ShipInstance, ordine iniziativa
  currentActorIndex: number     // Indice in initiativeOrder di chi agisce ora
  
  ships: ShipInstance[]
  missiles: MissileToken[]
  
  rangeBands: Record<string, string>  // basic mode only: key = [id1,id2].sort().join('_'), value = banda
  
  log: LogEntry[]
  
  mapSettings: {
    scale: number               // Moltiplicatore scala (1 = 648km/casella)
  }
}

type BattlePhase =
  | "setup"                     // Prima dell'inizio
  | "initiative"                // Tiro iniziativa
  | "acceleration"              // Fase accelerazione (ordine INVERSO)
  | "movement"                  // Movimento simultaneo
  | "attack"                    // Fase attacco
  | "actions"                   // Fase azioni equipaggio
  | "end"                       // Fine round, prep round successivo

interface LogEntry {
  id: string
  round: number
  phase: BattlePhase
  timestamp: string
  type: "move" | "attack" | "damage" | "action" | "system" | "info"
  shipId?: string
  message: string               // Testo leggibile in italiano
  details?: object              // Dati tecnici (DM, tiri, effetti)
}
```

---

## 5. Matematica Esagonale (utils/hex.js)

Griglia **flat-top** con coordinate assiali (q, r). Il lato piatto è in alto (ore 12).

```javascript
// === COORDINATE ===

// Assiali → cubo
export function axialToCube(q, r) {
  return { q, r, s: -q - r }
}

// Distanza tra due hex (formula cubica)
export function hexDistance(a, b) {
  const dq = Math.abs(a.q - b.q)
  const dr = Math.abs(a.r - b.r)
  const ds = Math.abs((-a.q - a.r) - (-b.q - b.r))
  return Math.max(dq, dr, ds)
}

// Somma vettori
export function hexAdd(a, b) {
  return { q: a.q + b.q, r: a.r + b.r }
}

// Scala vettore
export function hexScale(v, factor) {
  return { q: v.q * factor, r: v.r * factor }
}

// Magnitudine vettore (lunghezza in caselle)
export function hexMagnitude(v) {
  return hexDistance({ q: 0, r: 0 }, v)
}

// === 6 DIREZIONI (flat-top) ===
// Traveller Companion p.172
export const HEX_DIRECTIONS = [
  { q:  1, r:  0 }, // SE
  { q:  1, r: -1 }, // NE
  { q:  0, r: -1 }, // N
  { q: -1, r:  0 }, // NW
  { q: -1, r:  1 }, // SW
  { q:  0, r:  1 }, // S
]
export const DIRECTION_LABELS = ['SE', 'NE', 'N', 'NW', 'SW', 'S']

// Vicini di un hex
export function hexNeighbors(hex) {
  return HEX_DIRECTIONS.map(d => hexAdd(hex, d))
}

// === CONVERSIONE PIXEL ↔ HEX (flat-top) ===
// size = raggio del hex (pixel)

export function hexToPixel(q, r, size, offsetX = 0, offsetY = 0) {
  const x = size * (1.5 * q)
  const y = size * ((Math.sqrt(3) / 2) * q + Math.sqrt(3) * r)
  return { x: x + offsetX, y: y + offsetY }
}

export function pixelToHex(px, py, size, offsetX = 0, offsetY = 0) {
  const x = (px - offsetX) / size
  const y = (py - offsetY) / size
  const q = (2 / 3) * x
  const r = -(1 / 3) * x + (Math.sqrt(3) / 3) * y
  return hexRound({ q, r })
}

// Arrotonda a hex intero (necessario per pixelToHex)
export function hexRound(hex) {
  const rq = Math.round(hex.q)
  const rr = Math.round(hex.r)
  const rs = Math.round(-hex.q - hex.r)
  const dq = Math.abs(rq - hex.q)
  const dr = Math.abs(rr - hex.r)
  const ds = Math.abs(rs - (-hex.q - hex.r))
  if (dq > dr && dq > ds) return { q: -rr - rs, r: rr }
  if (dr > ds) return { q: rq, r: -rq - rs }
  return { q: rq, r: rr }
}

// === DISTANZA MINIMA TRA TRAIETTORIE ===
// Usata per "ships that pass in the night" — Traveller Companion p.172
// Entrambe le navi si muovono da start a end nel medesimo intervallo t∈[0,1].
// La distanza è piecewise-linear → il minimo è in t=0, t=1 o dove un componente
// cubo cambia segno. Ricerca O(1) sui breakpoint.
export function segmentMinDistance(a0, a1, b0, b1) {
  const dq0 = a0.q - b0.q
  const dr0 = a0.r - b0.r
  const dvq = (a1.q - a0.q) - (b1.q - b0.q)
  const dvr = (a1.r - a0.r) - (b1.r - b0.r)
  const dvs = -(dvq + dvr)
  const ds0 = -(dq0 + dr0)

  const candidates = [0, 1]
  if (dvq !== 0) candidates.push(-dq0 / dvq)
  if (dvr !== 0) candidates.push(-dr0 / dvr)
  if (dvs !== 0) candidates.push(-ds0 / dvs)

  let minDist = Infinity
  for (const t of candidates) {
    if (t < 0 || t > 1) continue
    const dq = dq0 + t * dvq
    const dr = dr0 + t * dvr
    minDist = Math.min(minDist, Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr)))
  }
  return minDist
}

// === RANGE BANDS ===
// MgT2e CRB p.164
export function getRangeBand(distance) {
  if (distance <= 0)  return 'Adjacent'
  if (distance <= 2)  return 'Short'
  if (distance <= 15) return 'Medium'
  if (distance <= 38) return 'Long'
  if (distance <= 77) return 'Very Long'
  return 'Distant'
}
```

---

## 6. Calcoli di Combattimento (utils/combat.js)

### 6.1 Iniziativa

```javascript
// 2D6 + Pilot skill + Ship Thrust [+ effetto Tactics(naval)] [+2 Holographic Controls]
// diceOverride: { results, total } per navi player con dadi fisici (v1.3.6)
// holographicControlsDM: DM+2 se profile.holographicControls (v2.6.0) — MgT2e CRB p.186
// MgT2e CRB p.165
export function rollInitiative(pilotSkill, thrust, tacticsEffect = 0, diceOverride = null, holographicControlsDM = 0) {
  const roll = diceOverride ?? roll2D6()
  const total = roll.total + pilotSkill + thrust + tacticsEffect + holographicControlsDM
  return {
    roll,
    total,
    breakdown: { roll: roll.total, pilotSkill, thrust, tacticsEffect, holographicControlsDM },
  }
}
```

### 6.2 Tiro di Attacco

```javascript
// 2D6 + Gunner + DM_dex + DM_aidGunners + DM_range + DM_weapon + DM_size + DM_evasive + DM_sensorLock
// Target: 8+
// MgT2e CRB p.163, p.167
export function rollAttack({
  gunnerSkill,
  dexDM,
  aidGunnersDM,     // da task chain pilota
  rangeDM,          // da getRangeDM()
  weaponDM,         // da weapons.js
  targetSizeDM,     // +1 per 1000 ton bersaglio (max +6)
  evasiveDM,        // negativo: -(pilotSkill) fisso per attacco schivato — CRB p.171
  sensorLockDM = 0, // effetto del tiro Sensor Lock — CRB p.167
  diceOverride = null,
}) {
  const roll = diceOverride ?? roll2D6()
  const total =
    roll.total + gunnerSkill + dexDM + aidGunnersDM +
    rangeDM + weaponDM + targetSizeDM + evasiveDM + sensorLockDM
  return {
    roll,
    total,
    effect: total - 8,
    hit: total >= 8,
    breakdown: {
      roll: roll.total, gunnerSkill, dexDM, aidGunnersDM,
      rangeDM, weaponDM, targetSizeDM, evasiveDM, sensorLockDM,
    },
  }
}

// Bande ordinate dalla più vicina alla più lontana — CRB p.165
export const RANGE_ORDER = ['Adjacent', 'Short', 'Medium', 'Long', 'Very Long', 'Distant']

// true se currentRangeBand è oltre il maxRange dell'arma
// 'Special' (missili, sandcaster) = mai fuori portata
export function isOutOfRange(maxRange, currentRangeBand) {
  if (!maxRange || maxRange === 'Special') return false
  return RANGE_ORDER.indexOf(currentRangeBand) > RANGE_ORDER.indexOf(maxRange)
}

export function getRangeDM(rangeBand) {
  const table = {
    Adjacent:   0,
    Short:      1,
    Medium:     0,
    Long:      -2,
    'Very Long': -4,
    Distant:   -6,
  }
  return table[rangeBand] ?? 0
}

// +1 per 1000 ton, max +6 — CRB p.163
export function getTargetSizeDM(tonnage) {
  return Math.min(6, Math.floor((tonnage ?? 0) / 1000))
}
```

### 6.3 DM Caratteristica

```javascript
// MgT2e CRB p.6
export function getCharDM(value) {
  if (value <= 0)  return -3
  if (value <= 2)  return -2
  if (value <= 5)  return -1
  if (value <= 8)  return  0
  if (value <= 11) return +1
  if (value <= 14) return +2
  return +3
}
```

### 6.4 Validazione Thrust (Griglia Hex)

```javascript
// Su griglia hex il Thrust si distribuisce tra direzioni.
// Vincolo: hexDistance({q:0,r:0}, delta) ≤ thrustAvailable
// NON usare Manhattan distance (|dq| + |dr|) — sbagliata su hex.
// Traveller Companion p.172
export function isValidThrustDelta(delta, thrustAvailable) {
  return hexDistance({ q: 0, r: 0 }, delta) <= thrustAvailable
}

export function applyThrust(currentVector, delta) {
  return hexAdd(currentVector, delta)
}

export function applyMovement(currentPosition, currentVector) {
  return hexAdd(currentPosition, currentVector)
}
```

### 6.5 Evasive Action

```javascript
// DM fisso = −pilotSkill per attacco schivato. Il thrust determina quanti attacchi si possono schivare,
// non il moltiplicatore del DM. CRB p.171: "fisso — non si moltiplica per il Thrust speso"
export function getEvasiveDM(pilotSkill, evasiveThrust) {
  if (evasiveThrust <= 0 || pilotSkill === 0) return 0
  return -pilotSkill
}
```

### 6.6 Critical Hits

```javascript
// Critical hit se Effect ≥ 6 — CRB p.165
export function isCriticalHit(effect) {
  return effect >= 6
}

// Severity = Effect − 5, clamped 1–6 — CRB p.169
export function getCriticalSeverity(effect) {
  return Math.max(1, Math.min(6, effect - 5))
}

// Conta i critical da soglia (ogni 10% hull massimo attraversato) — CRB p.169
export function getThresholdCriticalCount(prevHull, newHull, maxHull) {
  if (maxHull <= 0 || newHull >= prevHull) return 0
  const threshold = maxHull * 0.1
  const prevCrossed = Math.floor((maxHull - prevHull) / threshold)
  const newCrossed  = Math.floor((maxHull - newHull)  / threshold)
  return Math.max(0, newCrossed - prevCrossed)
}
```

### 6.7 Weapons Expansion (HG pp.28–31)

```javascript
// === AP TRAIT ===
// Parsa il tratto 'AP N' dall'array traits; ritorna il valore numerico (0 se assente).
// effectiveArmour = max(0, profile.armour − getApValue(traits))
export function getApValue(traits) {
  const ap = traits.find(t => /^AP \d+$/.test(t))
  return ap ? parseInt(ap.split(' ')[1], 10) : 0
}

// === MISSILE AMMO CAPACITY ===
// Capacità missili (Rack + Barbette) — non include siluri.
// racks×12 + barbettes×25 — HG p.28–29
export function countMissileAmmoCapacity(profile) {
  const turrets = profile.turrets ?? []
  let total = 0
  for (const t of turrets) {
    for (const w of t.weapons ?? []) {
      if (w === 'Missile Rack')     total += 12
      if (w === 'Missile Barbette') total += 25
    }
  }
  return total
}

// === TORPEDO AMMO CAPACITY ===
// Capacità siluri (Torpedo Barbette) — pool separato dai missili.
// torpedo_barbettes×3 — HG p.30–31
export function countTorpedoAmmoCapacity(profile) {
  const turrets = profile.turrets ?? []
  let total = 0
  for (const t of turrets) {
    for (const w of t.weapons ?? []) {
      if (w === 'Torpedo') total += 3
    }
  }
  return total
}

// === SANDCASTER AMMO CAPACITY ===
// 20 canister per slot sandcaster.
export function countSandcasters(profile) {
  const turrets = profile.turrets ?? []
  let total = 0
  for (const t of turrets) {
    for (const w of t.weapons ?? []) {
      if (w === 'Sandcaster') total += 20
    }
  }
  return total
}

// === BARBETTE DAMAGE FORMULA ===
// Il multiplier ×3 si applica DOPO la sottrazione armatura — HG p.29.
// netDamage = max(0, roll + effect − effectiveArmour) × damageMultiple
// damageMultiple viene letto da WEAPONS[id].damageMultiple (1 per torrette, 3 per barbette).
// Missile e Torpedo usano damageMultiple=1 (danno per-proiettile, non ×3).

// === MISSILE IMPACT (CRB p.173) ===
// Attack roll DM per salvo missile all'impatto.
// DM = count (salvo size, +1/missile) + 2 (Smart, solo se launcher TL ≥ 9, CRB p.79) − evasivePilot
export function computeMissileAttackDM(count, hasSmart = true, evasivePilot = 0) {
  return count + (hasSmart ? 2 : 0) - evasivePilot
}

// Formula danno per salvo missile — CRB p.173 IMPACT.
// Roll 4D6 (Missile) o 6D6 (Torpedo) per UN singolo proiettile.
// netDamage = max(0, roll − armour) × min(Effect, count)
export function computeMissileImpactDamage(roll, armour, effect, count) {
  return Math.max(0, roll - armour) * Math.min(effect, count)
}
```

---

## 7. Interfaccia Utente

### 7.1 Layout Dashboard

Layout a 3 colonne:

```text
┌──────────────┬────────────────────────────────────────────┐
│              │  Header: logo + titolo                     │
│  Pannello    ├────────────────────────────────────────────┤
│  Profili     │  [CommandConsole] │ [TacticalDisplay]      │
│  (sinistra)  │  Modalità combat  │  Idle: reticolo        │
│              │  Nuova / Riprendi │  Preview: roster navi  │
└──────────────┴────────────────────────────────────────────┘
```

- **Pannello Profili** (colonna sinistra): lista profili con filtro, azioni ✎ ⧉ ⊗, import/export, accesso catalogo.
- **CommandConsole** (colonna centrale fissa 340 px): selezione modalità, pulsanti Nuova Sessione / Riprendi Sessione.
- **TacticalDisplay** (colonna destra): in stato idle mostra il reticolo di standby; dopo aver selezionato un file di sessione, mostra `SessionPreview` con round, fase, modalità e roster navi — il GM conferma prima di entrare in battaglia.

### 7.2 Layout Battaglia

```text
┌──────────────────────────────────────────────────────────┐
│  HUD overlay (top-left): Round 3 | Fase: Attacco         │
│  PhaseTracker (top-right): ordine iniziativa             │
│  LogToggle (bottom-right): pulsante espandi/collassa log │
├──────────────────────────────────────────────────────────┤
│                                                          │
│                                                          │
│              CANVAS  (hex map)                           │
│                                                          │
│   [token navi con frecce vettore e ghost]                │
│   [token missili con contatore thrust]                   │
│                                                          │
│                                                          │
│  BattleLog (bottom, collassabile, overlay trasparente)   │
└──────────────────────────────────────────────────────────┘
```

### 7.3 HUD (overlay minimo)

```text
Round 3 / ∞     Fase: ATTACCO     [Prossima fase →]
```

Posizionato top-left, sfondo semi-trasparente scuro, testo bianco.

**Pulsante ⌂** — apre modale di conferma "ABBANDONA SESSIONE" prima di tornare alla dashboard. I dati non salvati vengono persi se confermato.

### 7.4 Phase Tracker

Mostra la sequenza delle navi nell'ordine di iniziativa, con evidenziazione della nave che agisce ora. Posizionato top-right, collassabile.

```text
Iniziativa:
● Nora's Revenge  (ini: 14)  ← agisce ora
○ Far Trader      (ini: 11)
○ Fighter-1       (ini:  9)
○ Fighter-2       (ini:  9)
```

### 7.5 Context Menu — Cella Vuota

Appare al right-click su cella vuota della mappa.

```text
┌──────────────────────────────┐
│ ➕ Aggiungi nave qui         │
│ ─────────────────────────── │
│ 📂 Carica profili nave       │
│ 💾 Salva profili nave        │
│ ─────────────────────────── │
│ 🎲 Tira iniziativa (tutti)   │  ← solo fase: initiative
│ ─────────────────────────── │
│ 🔄 Fase successiva           │
└──────────────────────────────┘
```

### 7.6 Context Menu — Token Nave

Appare al right-click su un token nave. Le azioni visibili dipendono dalla **fase corrente**.

```text
┌──────────────────────────────┐
│ [Nome Nave] — Hull: 18/22    │  ← sempre visibile
│ ─────────────────────────── │
│ 🚀 Applica Thrust            │  ← solo fase: acceleration (vectorial only)
│ 🧭 Manovra…                  │  ← solo fase: acceleration (basic mode only)
│ ─────────────────────────── │
│ 🎯 Attacca...                │  ← solo fase: attack
│ 🚀 Lancia Missili...         │  ← solo fase: attack + ha Missile Rack
│ ─────────────────────────── │
│ ⚡ Azione equipaggio...      │  ← solo fase: actions
│ ─────────────────────────── │
│ 📊 Scheda nave               │  ← sempre visibile
│ ─────────────────────────── │
│ 🗑️  Rimuovi dalla battaglia  │  ← sempre visibile
└──────────────────────────────┘
```

### 7.7 Context Menu — Token Missile

```text
┌──────────────────────────────┐
│ Salvo: 3 missili             │
│ Bersaglio: Far Trader        │
│ Thrust rimanente: 7/10       │
│ ─────────────────────────── │
│ ✏️  Modifica salvo           │
│ 💥 Risolvi impatto           │
│ 🗑️  Rimuovi salvo            │
└──────────────────────────────┘
```

---

## 8. Modali

### 8.1 ShipProfileModal

Crea o modifica un profilo nave.

**Sezioni del form:**

1. **Identità** (tutti opzionali tranne nome)
   - Nome nave ★
   - Classe, Descrizione, Costo

2. **Struttura** (hull e armor obbligatori)
   - Tonnellaggio, Hull max ★, Armatura ★

3. **Propulsione** (thrust obbligatorio)
   - Thrust M-Drive ★, Jump Drive, Power Plant

4. **Armi** (slot torrette e bay)
   - Aggiungi/rimuovi torrette
   - Per ogni torretta: scelta armi dal dropdown

5. **Elettronica** (tutto opzionale)
   - Computer rating, Tipo sensori, Software

6. **Equipaggio** (pilot obbligatorio, gunner se ha armi)
   - Slider 0–5 per ogni ruolo

7. **Logistica** (tutto opzionale)
   - Carburante, Carico, Passeggeri

**Azioni:** Salva, Annulla, Duplica, Elimina (se in modifica)

### 8.2 AddShipModal

Seleziona un profilo da aggiungere alla battaglia.

- Lista profili disponibili con filtro per nome
- Preview del profilo selezionato
- Scelta fazione (giocatori / NPC / neutrale)
- Scelta colore token
- Posizione iniziale: "clicca sulla mappa per posizionare"

### 8.3 ThrustModal

Applica Thrust a una nave nel round corrente.

**Layout:**

- In alto: vettore corrente → freccia → vettore risultante (preview)
- Centro: 6 pulsanti hex per direzione ± (E, NE, NW, W, SW, SE)
- Sotto: input numerici Δq e Δr con validazione in tempo reale
- Barra: Thrust disponibile / usato visivamente

**Logica:**

- Ogni click su un pulsante direzionale applica +1 o -1 nella direzione
- Validazione: hexDistance({q:0,r:0}, delta) ≤ thrustAvailable
- Anteprima sulla mappa: ghost della posizione dopo il movimento con il nuovo vettore

### 8.4 AttackModal

Risolve un attacco arma.

**Step 1 — Configurazione:**

- Seleziona arma (da torretta/bay disponibili)
- Seleziona bersaglio (dropdown navi nemiche)
- Mostra range band calcolata automaticamente
- Mostra tutti i DM applicabili (range, dimensione, sensor lock, ecc.)

**Step 2 — Tiro:**

- Pulsante "Lancia 2D6"
- Mostra il risultato visivo (due dadi animati)
- Calcola totale con tutti i DM
- Mostra: Colpito / Mancato + Effetto

**Step 3 — Danno (se colpisce):**

- Mostra dado danno dell'arma
- Pulsante "Lancia danno"
- Calcola danno finale (incluso Effetto dell'attacco)
- Applica automaticamente i danni allo Hull dell'istanza

### 8.5 ActionModal

Azioni della fase Actions per ogni ruolo equipaggio.

**Opzioni per ruolo:**

- **Captain:** Improve Initiative → roll Leadership
- **Engineer:** Overload Drive / Overload Plant / Repair System / Offline System / Jump
- **Sensor Operator:** Sensor Lock / Electronic Warfare
- **Gunner:** Reload Turret
- **Any:** Reassignment

Ogni azione mostra la difficoltà, il check richiesto, e i DM pertinenti. Il GM tira i dadi e inserisce il risultato, oppure usa il DiceRoller integrato.

### 8.6 ShipDetailModal

Visualizzazione completa della scheda nave (read-only durante la battaglia).
Mostra profilo completo + stato attuale + log delle azioni di quella nave nel round.

### 8.7 BasicManoeuvreModal

Gestione manovra in modalità base (non vettoriale). Solo visibile in fase `acceleration`, `combatMode === 'basic'`.

**Layout:**

- Intestazione: nave che manovra e bersaglio selezionato
- Toggle: **Approach** / **Flee** (direzione del movimento)
- Barra costo thrust con banda corrente → banda risultante
- Slider thrust per nave manovrante (0 → thrust disponibile)
- Pulsante **GM SET** per override diretto della banda senza costo thrust (controllo GM)

**Logica:**

```text
costoBanda = RANGE_BAND_MOVE_COST[bandaCorrente]
canConfirm = movingThrust >= costoBanda && !noChange
```

- `Approach`: riduce di 1 la banda (verso `Adjacent`); solo thrust della nave che agisce
- `Flee`: aumenta di 1 la banda (verso `Distant`); solo thrust della nave che agisce
- Ogni nave agisce nel proprio turno iniziativa — se entrambe si avvicinano la banda scende di 2 passi nel round
- `GM SET` chiama `setRangeBand` direttamente — nessun costo thrust (usare per setup iniziale e navi piccole a Very Long)
- Conferma chiama `applyBasicMovement(movingId, targetId, direction, movingThrust)` — scala `thrustUsedThisRound` solo sulla nave che agisce

**Costi banda (CRB p.161):**

| Banda corrente | Thrust richiesto |
| -------------- | ---------------- |
| Adjacent       | 1                |
| Short          | 2                |
| Medium         | 5                |
| Long           | 10               |
| Very Long      | 25               |
| Distant        | 50               |

---

## 9. Rendering Canvas

### 9.1 Layer di Rendering

Il Canvas viene ridisegnato ogni frame con i seguenti layer nell'ordine:

```text
1. Griglia hex (sfondo)
2. Highlight celle (celle selezionate, range di movimento, ecc.)
3. Ghost positions (posizioni previste semi-trasparenti)
4. Frecce vettore (per ogni nave)
5. Token missili
6. Token navi
7. Label navi (nome + HP bar)
8. UI overlay (anteprima thrust, archi di fuoco)
```

### 9.2 Rendering Token Nave

Ogni token è un cerchio con:

- **Colore** della fazione (impostabile nel AddShipModal)
- **Lettera** identificativa (iniziale nome) al centro
- **HP bar** semicircolare attorno al token (verde→giallo→rosso)
- **Freccia vettore** che parte dal centro, lunghezza = magnitudine vettore, direzione = direzione vettore
- **Ghost** semitrasparente sulla casella dove sarà al prossimo movimento

### 9.3 Pan e Zoom

- **Pan:** drag con tasto sinistro su area vuota (cursore = grab)
- **Zoom:** scroll del mouse (range: 0.3× – 3×)
- **Reset view:** doppio click su area vuota

### 9.4 Selezione e Interazione

- **Single click** su token nave → seleziona nave (evidenzia token)
- **Right-click** → context menu (vedi sezione 7)
- **Hover** su token → tooltip con nome + hull

---

## 10. Flusso del Round

### 10.1 Sequenza Completa

```text
╔══════════════════════════════════════╗
║  INIZIO ROUND                        ║
╠══════════════════════════════════════╣
║  FASE: INIZIATIVA                    ║
║  → Roll per ogni nave                ║
║  → Ordina in InitiativeOrder         ║
╠══════════════════════════════════════╣
║  FASE: ACCELERAZIONE                 ║
║  (ordine INVERSO di iniziativa)      ║
║  Per ogni nave:                      ║
║  → GM apre ThrustModal               ║
║  → Applica delta vettore             ║
║  → Segnala "ha agito"                ║
╠══════════════════════════════════════╣
║  FASE: MOVIMENTO (simultaneo)        ║
║  → Tutte le navi: pos += vector      ║
║  → Tutti i missili: pos += vector    ║
║    + missile spende 1 thrust         ║
║  → Check "ships that pass in the     ║
║    night" (distanza minima percorso) ║
║  → Check dogfighting                 ║
╠══════════════════════════════════════╣
║  FASE: ATTACCO                       ║
║  (ordine DIRETTO di iniziativa)      ║
║  Per ogni nave:                      ║
║  → GM apre AttackModal               ║
║  → Risolve attacchi                  ║
║  → Applica danni                     ║
╠══════════════════════════════════════╣
║  FASE: AZIONI                        ║
║  (ordine DIRETTO di iniziativa)      ║
║  Per ogni nave:                      ║
║  → GM apre ActionModal               ║
║  → Risolve azioni equipaggio         ║
╠══════════════════════════════════════╣
║  FINE ROUND                          ║
║  → Reset thrustUsedThisRound = 0     ║
║  → Reset hasActedThisPhase = false   ║
║  → round++                           ║
║  → Ripeti                            ║
╚══════════════════════════════════════╝
```

**Modalità Base — fasi saltate:**

In `combatMode === 'basic'` la fase `movement` viene saltata automaticamente da `advancePhase`. Il flusso diventa:

```text
Initiative → Acceleration → Attack → Actions → End
```

La fase `acceleration` in basic mode usa `BasicManoeuvreModal` per modificare le bande di distanza (`rangeBands`) invece di aggiornare vettori e posizioni hex.

### 10.2 Ships That Pass in the Night

Durante la fase Movimento, per ogni coppia di navi nemiche si verifica se il percorso le porta a distanza Short (≤2 hex) in qualche punto della traiettoria. Se sì:

- Il sistema segnala l'evento nel log
- Il GM può aprire una finestra di fuoco temporanea prima di completare il movimento

### 10.3 Dogfighting

Quando due navi terminano il movimento nella stessa casella:

- Il sistema segnala automaticamente la condizione
- Si passa a round da 6 secondi con le regole Dogfight del Core Rulebook
- L'app gestisce il check Pilot contrapposto e i DM dimensione/thrust

---

## 11. Import / Export JSON

### 11.1 Formato File Profili

```json
{
  "version": "1.0",
  "type": "ship-profiles",
  "exportedAt": "2025-01-15T14:30:00Z",
  "profiles": [
    { ...ShipProfile },
    { ...ShipProfile }
  ]
}
```

### 11.2 Formato File Battaglia

```json
{
  "version": "1.0",
  "type": "battle-state",
  "exportedAt": "2025-01-15T14:30:00Z",
  "battle": { ...BattleState }
}
```

### 11.3 Funzioni I/O

Tutte le funzioni sono esportate da `utils/io.js`. Validation centralizzata in `parseJSONFile` (privata).

```javascript
// Legge il file, parsa il JSON, valida il type tag.
// Lancia su: file.text() reject, JSON malformato, struttura inattesa, type errato.
async function parseJSONFile(file, expectedType) {
  let text
  try {
    text = await file.text()
  } catch (e) {
    throw new Error(`Cannot read file: ${e.message}`, { cause: e })
  }
  let data
  try {
    data = JSON.parse(text)
  } catch (e) {
    throw new Error(`Invalid file: malformed JSON. (${e.message})`, { cause: e })
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid file: unexpected JSON structure.')
  }
  if (data.type !== expectedType) {
    throw new Error(`Invalid file: wrong type. Expected "${expectedType}", got "${data.type ?? 'none'}".`)
  }
  return data
}

// Export profili → download JSON
export function exportProfiles(profiles) {
  downloadJSON(
    { version: '1.0', type: 'ship-profiles', exportedAt: new Date().toISOString(), profiles },
    `traveller-profiles-${Date.now()}.json`
  )
}

// Import profili — ritorna l'array profiles
export async function importProfiles(file) {
  const data = await parseJSONFile(file, 'ship-profiles')
  if (!Array.isArray(data.profiles)) {
    throw new Error('Invalid file: "profiles" field missing or not an array.')
  }
  return data.profiles
}

// Export battaglia → download JSON
export function exportBattle(battle) {
  downloadJSON(
    { version: '1.0', type: 'battle-state', exportedAt: new Date().toISOString(), battle },
    `traveller-battle-round${battle.round}-${Date.now()}.json`
  )
}

// Import battaglia — ritorna solo l'oggetto battle
export async function importBattle(file) {
  const data = await parseBattleFile(file)
  return data.battle
}

// Import battaglia — ritorna il wrapper completo { version, type, exportedAt, battle }
// Usato da Dashboard per la preview (round, fase, timestamp).
export async function parseBattleFile(file) {
  const data = await parseJSONFile(file, 'battle-state')
  if (!data.battle || typeof data.battle !== 'object') {
    throw new Error('Invalid file: "battle" field missing or not an object.')
  }
  return data
}

function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
```

---

## 12. Profili Nave Predefiniti

Includere almeno questi profili come default per test e gioco rapido:

| Nome | Tonnellaggio | Hull | Thrust | Armi | Note |
| --- | --- | --- | --- | --- | --- |
| Free Trader (Beowulf) | 200 ton | 22 | 1 | 1× doppia torretta (pulse+missile) | Mercantile standard |
| Scout/Courier | 100 ton | 11 | 2 | 1× doppia torretta (pulse+missile) | Versatile |
| Fighter Leggero | 10 ton | 2 | 6 | 1× singola torretta (pulse) | Alta manovrabilità |
| Patrol Cruiser | 400 ton | 44 | 4 | 2× triple torrette | Militare medio |
| Far Trader | 200 ton | 22 | 1 | 1× singola torretta (sandcaster) | Mercantile difensivo |

---

## 13. Scope MVP e Roadmap

### 13.1 MVP — Versione 1.0

Funzionalità incluse nella prima versione funzionante:

- ✅ Mappa hex con pan/zoom
- ✅ Token navi con frecce vettore
- ✅ Sistema vettoriale completo (thrust → vettore → movimento)
- ✅ Context menu tasto destro
- ✅ CRUD profili nave con form progressivo
- ✅ Import/export JSON (profili + battaglia)
- ✅ Flusso round guidato (tutte le fasi)
- ✅ Risoluzione attacchi con calcolo DM automatico
- ✅ Danni e critical hits
- ✅ Token missili con thrust proprio
- ✅ Range band calcolate automaticamente
- ✅ Sensor lock
- ✅ Log eventi
- ✅ Profili predefiniti
- ✅ Catalogo navi ufficiale HG 2022 (sola lettura, filtri per categoria)
- ✅ Dashboard layout 2 colonne con preview sessione prima del caricamento
- ✅ Modale conferma eliminazione profilo
- ✅ Modale conferma abbandono sessione (⌂ HUD)
- ✅ Suite di test (Vitest — utils, store, componenti UI)
- ✅ Autosave IndexedDB — persist dopo ogni azione significativa, restore al mount
- ✅ Pulsante "Riprendi Autosalvataggio" in Dashboard con round/fase/navi/timestamp
- ✅ Error boundary globale — cattura crash render, mostra UI recovery con pulsante ricarica
- ✅ `utils/db.js` — wrapper IndexedDB testato con fake-indexeddb (285 test totali)
- ✅ `utils/io.js` — import/export JSON testato con mock File (666 test totali)

### 13.2 Versione 1.1 — Persistenza e Resilienza ✅ COMPLETATA

**Autosave su IndexedDB** — implementato:

- `utils/db.js`: wrapper IndexedDB (openDB, dbGet, dbPut, dbDelete) — due object store: `battle` e `profiles`
- `hooks/useAutosave.js`: subscriber Zustand → IndexedDB dopo ogni cambio significativo (ships, missiles, round, phase, log, initiativeOrder); restore al mount solo se `saved.ships.length > 0` e store vuoto
- Dashboard: pulsante `↺ RIPRENDI AUTOSALVATAGGIO` visibile solo se IndexedDB ha sessione con navi; mostra round, fase, contatore navi, timestamp
- `↓ RIPRENDI DA FILE` (JSON) sovrascrive IndexedDB al caricamento — sorgente di verità unica: lo store Zustand
- `savedAt: ISO string` aggiunto al payload export JSON

**Error boundary globale** — implementato:

- `ErrorBoundary` class component in `components/ui/ErrorBoundary.jsx`
- Wrappa `<App />` in `main.jsx`
- Mostra messaggio errore leggibile + pulsante "RICARICA PAGINA"
- `componentDidCatch` logga stack in console

### 13.3 Versione 1.2 — HUD Contestuale ✅ COMPLETATA

**Tooltip hover nave** — implementato:

- `useShipHover.js`: hook SRP — rileva via `pixelToHex` quale ship è sotto il cursore, arma un timer da 200ms prima di mostrare il tooltip; resetta il timer ad ogni mousemove (nessun flickering durante il pan); cancella immediatamente su mousedown, mouseleave, cella vuota
- `ShipTooltip.jsx`: pannello HTML via `createPortal` — mostra nome, fazione (colore), barra hull colorata (verde/giallo/rosso), vettore + magnitudine, thrust disponibile, evasione (se attiva), iniziativa, sensor lock → nome target (se attivo), "Locked by [nome]" (se il sensore altrui è puntato su questa nave), "⚡ N× missile inbound" (se missili in volo verso questa nave), lista critical hits con severità; si posiziona automaticamente accanto al cursore con flip verso il centro del viewport se il cursore è oltre il 65% del bordo
- `uiStore`: stato `hoveredShip { shipId, x, y }` + `setHoveredShip` / `clearHoveredShip`
- Si nasconde automaticamente all'apertura del context menu
- `BattleMap.jsx`: combina `onMouseMove` e `onMouseDown` da entrambi i hook; aggiunge `onMouseLeave`

**Phase-gating context menu** — implementato:

- `ContextMenu.jsx` / `ShipContextMenu`: legge `phase` da battleStore, mostra solo le azioni valide per la fase corrente (acceleration → thrust/evasione; attack → attacca/missili; actions → azione equipaggio)
- `EmptyContextMenu`: "Tira iniziativa" visibile solo in fase `initiative`

| Campo | Valore |
| ----- | ------ |
| Nome nave | `profile.name` |
| Fazione | colore + etichetta (Giocatori / NPC / Neutrali) |
| Hull | barra `hullCurrent / hull` con colore stato (verde/giallo/rosso) |
| Vettore corrente | `(q, r)` + magnitudine in caselle |
| Thrust disponibile | `thrust - thrustUsedThisRound` |
| Evasione dichiarata | thrust evasivo se > 0 |
| Critical hits | lista sistemi colpiti con severità, se presenti |
| Iniziativa | valore estratto nel round corrente |

### 13.3b Versione 1.3.1 — Localizzazione UI ✅ COMPLETATA

- Tutte le stringhe visibili tradotte in inglese (22 file); documentazione `doc/` invariata
- Brand watermark (logo + "THRUST & DRIFT") in basso a destra sul canvas di battaglia
- Battle Log collassato per impostazione predefinita

### 13.3c Versione 1.3.2 — Undo ✅ COMPLETATA

**Undo snapshot-based** — implementato:

- `battleStore`: `undoStack[]` (max 20 entry), `pushHistory()`, `undoLastAction()` — tutte le 19 azioni user-facing chiamano `pushHistory` prima della mutazione
- Flag `_skipHistory` su `addCriticalHit` e `_skipThreshold` su `applyDamage` impediscono doppio push nelle chiamate ricorsive interne
- `resetBattle` e `importBattleState` azzerano lo stack
- `HUD`: pulsante `⟲` (disabilitato/opaco se stack vuoto) + shortcut `Ctrl+Z` / `Cmd+Z` globale
- 370 test (da 355) — nuove suite: comportamento core, cap 20, pulizia stack, flag di soppressione, invariante `advancePhase→startNextRound`, pulsante HUD

### 13.3e Versione 1.3.4 — wh() wrapper + Redo ✅ COMPLETATA

**Wrapper `wh()` e redo stack:**

- `wh(fn)` / `wh(guard, fn)` — funzione definita dentro `create()`; `pushHistory()` automatico su tutte le azioni user-facing; la forma con guard impedisce push su chiamate no-op
- `applyDamage` e `addCriticalHit` mantengono push condizionale manuale (flag `_skipThreshold` / `_skipHistory`)
- `redoStack[]` in state; `pushHistory()` lo azzera ad ogni nuova azione
- `undoLastAction()` salva stato corrente su `redoStack`; `redoLastAction()` ripristina e appende `↷ Redo` nel log
- `resetBattle` e `importBattleState` azzerano entrambi gli stack
- HUD: bottone `↷` + `Ctrl+Y` / `Cmd+Shift+Z`
- 386 test (da 373)

### 13.3d Versione 1.3.3 — Undo refactor ✅ COMPLETATA

**Contract esplicito e log append-only:**

- `buildNextRoundState(s)` — funzione pura estratta fuori dallo store; condivisa da `startNextRound` e `advancePhase`; elimina l'invariante implicita "startNextRound non deve mai essere chiamata standalone"
- `startNextRound` pubblico ora chiama `pushHistory()` autonomamente — sicuro da invocare direttamente
- `advancePhase` usa `buildNextRoundState` direttamente al posto di delegare a `startNextRound` — nessun doppio push
- Log escluso dagli snapshot undo; `undoLastAction` appende entry `↩ Undo — restored to Round N, PHASE` invece di rollback
- 373 test (da 370)

### 13.4 Versione 1.3 — Effetti Visivi Canvas

Animazioni non bloccanti su Canvas (layer sopra i token, `requestAnimationFrame`).  
Tutti gli effetti sono puramente decorativi — non bloccano input, non modificano stato di gioco, si esauriscono in autonomia.

**Effetti trigger-based** (one-shot, si attivano su evento e svaniscono):

| Effetto | Trigger | Descrizione | Fonte regola |
| ------- | ------- | ----------- | ------------ |
| **Raggio laser** | Attacco confermato (Beam/Pulse Laser) | Linea animata da torretta a bersaglio, fade-out ~0.3 s; colore differenziato per tipo arma | CRB p.167 |
| **Scia missile** | Ogni tick di movimento missile (fase Movement) | Trail di particelle lungo la traiettoria percorsa nel round | TC p.175 |
| **Impatto** | Hit confermato (Effect ≥ 0) | Burst di scintille radiali sul token colpito, fade-out ~0.5 s | CRB p.167 |
| **Chaff** | Sandcaster intercetta salvo (tiro difesa 3+) | Lampo istantaneo di polvere/frammenti intorno alla torretta del sandcaster al momento della risoluzione impatto; durata ~0.2 s | CRB p.162 — Close-in defence |
| **Thrust plume** | Applicazione thrust confermata (fase Acceleration) | Pennacchio nella direzione opposta al delta-v applicato, fade-out ~0.4 s | TC p.170 |
| **Critical hit flash** | Critical hit inflitto | Lampo rosso non-bloccante sul token colpito, con icona sistema danneggiato (M-Drive, Sensors, ecc.) | CRB p.167 — Critical Hits table |
| **Dogfight entry** | Due navi terminano il movimento nella stessa cella | Avviso "DOGFIGHT" sulla mappa con linea di collegamento tra i due token; persiste fino a risoluzione | CRB p.162 |

**Effetti persistenti** (overlay sul token, durano finché la condizione è attiva):

| Effetto | Condizione | Descrizione | Fonte regola |
| ------- | ---------- | ----------- | ------------ |
| **Sensor lock ring** | Nave ha sensor lock attivo su bersaglio (`sensorLockOn ≠ null`) | Linea tratteggiata ciano dalla nave al bersaglio; piccolo anello sul token bersaglio | TC p.182 — Sensor Lock action |
| **Evasive aura** | `evasiveThrust > 0` dichiarato (fase Acceleration) | Alone giallo semi-trasparente attorno al token; scompare a fine round | TC p.170 — Evasive Action |
| **Missile esaurito** | `thrustRemaining === 0` prima dell'impatto | Token missile sbiadito/grigio, traccia intermittente — segnala che non raggiungerà il bersaglio | TC p.175 |

> **Nota (aggiornata v1.20.4):** L'EW anti-missile è ora implementata come crew action separata (`missile_ew`, Difficult 10+) per CRB p.173 — si applica ai salvi in volo, non genera un effetto canvas persistente. Il **Sensor lock ring** resta l'unico effetto canvas legato all'EW offensiva.

### 13.3f Versione 1.3.5 — Modello Equipaggio Array ✅ COMPLETATA

**Crew array con skill multiple per membro:**

- `crew` su `ShipProfile` cambiato da oggetto piatto `{pilot:N,...}` ad array `[{id, name, skills:{...}}]`; ogni membro può avere più skill (es. pilota/artigliere su fighter singolo posto)
- `src/utils/crew.js`: `getCrewSkill(crew, skill)` retrocompatibile (gestisce entrambi i formati), `migrateCrew(legacy)` (converte vecchio formato), `blankCrewMember()`
- `ShipProfileForm`: sezione Crew ricostruita — aggiungi/rimuovi membri nominati; ogni riga ha campo nome + input skill compatti (PLT/CPT/ENG/GNR/SEN 0–5); `initForm` migra automaticamente formato legacy
- `ActionModal`: nuova selezione membro equipaggio prima dell'azione; solo azioni coerenti con skill del membro selezionato
- `ShipDetailModal`: sezione Crew mostra nome + skill per membro
- `battleStore`, `EvasiveModal`, `useAttackSetup`: tutti gli accessi `crew.pilot`/`crew.gunner` sostituiti con `getCrewSkill`
- 403 test (da 386)

### 13.3g Versione 1.3.6 — Dadi Fisici Giocatori ✅ COMPLETATA

**Player manual dice entry:**

- Navi con `faction === 'players'` entrano nei modal di tiro con input 2D6 vuoti — il giocatore inserisce il risultato dei dadi fisici
- `DiceInput` (`src/components/forms/DiceInput.jsx`): due input 1–6 che partono vuoti; emette `null` finché entrambi i dadi non sono validi; totale mostra `?` finché incompleto; pulsante 🎲 per auto-roll digitale opt-in
- `InitiativeModal`: navi player mostrano `DiceInput` (vuoto all'apertura); CONFIRM disabilitato finché tutte le navi player non hanno inserito i dadi; navi NPC auto-rollate al CONFIRM; REROLL azzera tutti gli input
- `AttackModal`: `AttackRollStep` mostra `DiceInput` + "CONFIRM ROLL" per attaccanti player (disabilitato finché dadi incompleti); NPC mantengono auto-roll
- `ActionModal`: `DiceInput` per navi player su azioni non-auto; azzerato ad ogni cambio azione
- `rollInitiative` / `rollAttack` in `combat.js`: accettano `diceOverride` opzionale (retrocompatibile)
- `rollAllInitiative` in `battleStore`: accetta `diceOverrides: { [shipId]: {results, total} }` map

### 13.3h Versione 1.3.7 — Skill DM Override ✅ COMPLETATA

**Override skill level per azione:**

- `ActionModal`: quando si seleziona un'azione non-auto, compare input numerico con il valore base dello skill del membro selezionato
- Il GM può sovrascrivere per specializzazioni (es. Engineer(M-Drive) 3 invece del generico Engineer 2 del profilo)
- Pulsante `↺` ripristina il valore base; il tiro usa il valore override come DM

### 13.5 Versione 1.4 — Dogfighting

- Rilevamento automatico navi nella stessa cella → transizione a round da 6 secondi
- Check Pilot contrapposto; DM tonnaggio/thrust; gestione più gruppi in parallelo
- Flusso micro-round (6 tick) prima della fase Attacco standard; navi esterne non bloccate
- Fuga dal dogfight con check inseguimento
- Electronic warfare (jamming), evasive action avanzata
- Vedi [dogfight-system-design.md](dogfight-system-design.md)

### 13.6 Versione 1.4.2 — Ships That Pass in the Night

Durante la fase Movimento, per ogni coppia di navi ostili si verifica se le traiettorie si avvicinano a distanza ≤ Short (≤ 2 hex) in qualche punto del percorso — anche se le posizioni finali sono distanti.

**Meccanica** (spec §10.2, Traveller Companion p.172):

- Calcolo della distanza minima tra i segmenti di traiettoria di due navi (posizione iniziale → posizione finale per ogni nave)
- Se `minDistance ≤ 2` e le navi sono di fazioni ostili → finestra di fuoco temporanea
- Il GM viene notificato via modal; può risolvere un attacco rapido (senza spostarsi dalla fase Movimento) oppure ignorare
- L'attacco usa le normali regole AttackModal ma con range band calcolata sulla distanza minima, non sulla posizione finale
- Le navi completano comunque il movimento dopo la risoluzione

**Scope tecnico:**

- `utils/hex.js` — `segmentMinDistance(a0, a1, b0, b1)`: distanza minima tra due traiettorie lineari simultanee; ricerca analitica O(1) sui breakpoint dei componenti cube (dq, dr, ds)
- `battleStore` — `resolveMovement` rileva le coppie ostili in transito prima di aggiornare le posizioni; risultati in `passingEncounters[]` (escluse: stessa fazione, navi in dogfight, navi che finiscono nello stesso hex); `dismissPassingEncounter(id)` rimuove l'entry dopo la risoluzione
- `PassingAttackModal` — mostra gli incontri uno alla volta; per ogni coppia entrambe le navi possono sparare indipendentemente; l'incontro si chiude solo dopo che entrambi i lati hanno agito (o passato); i flag `firedA`/`firedB` sull'encounter tracciano chi ha già sparato; il pulsante mostra `✓ FIRED` ed è disabilitato dopo l'uso; `markPassingEncounterFired(id, side)` in battleStore; il `rangeBand` visualizzato è quello della distanza minima
- `passingEncounters` non è incluso negli snapshot undo/redo — è stato transitorio di UI

### 13.7 Versione 1.5 — Abbordaggio ✅ COMPLETATA

4 fasi complete: Approccio → Contatto → Conflitto → Sicurezza (HG 2022 pp.125–135).

**Scope tecnico implementato:**

- `utils/boarding.js` — `ENTRY_METHODS`, `CUT_TOOLS`, `getHullResilience(component, armor, armored)`, `cuttingDamage(toolKey, effect)`, `rollStackingCheck()`, `rollMissedShot(armoredBulkhead)`, `getContactDM(boarding)`, `getWeaponSpaceDM(weaponClass)`
- `battleStore` — slice `boardings[]` incluso negli snapshot undo/redo; `inBoarding: null` su ShipInstance; 7 azioni: `startBoarding`, `advanceBoardingPhase`, `setContactMethod`, `toggleDefenderRotation`, `toggleForcedLinkage`, `setObjective`, `resolveBoarding`; `updateShipFaction`; export/import
- `BoardingSetupModal` — selezione bersaglio con guard (distanza ≤ 1, thrust ≥ bersaglio o M-Drive disabilitato)
- `BoardingContactModal` — picker metodo ingresso, toggle rotazione/forced-linkage, checker dadi per metodi con check, hull-cut tracker con resilienza per componente e armatura
- `BoardingConflictModal` — 3 checkbox obiettivi tattici, roll stacking, missed-shot table con toggle paratia corazzata, reminder DM armi
- `BoardingOutcomeModal` — picker esito, trasferimento fazione opzionale su attacker_wins
- `ContextMenu` — voce "⚔ Board [target]…" condizionata a regole §2 [boarding-system-design.md](boarding-system-design.md)
- `HUD` — badge ⚔ BOARDING per ogni boarding attivo, con link diretto alla fase corrente
- Tutta la UI in inglese — nessuna stringa italiana nell'interfaccia

**Scope escluso da v1.5:** abstract mode (CRB p.175) — rimandato a versione successiva.

### 13.7b Versione 2.15.0 — Roster Boarder + Sandcaster contro i Boarder ✅ COMPLETATA

Il RAW non fornisce stat block per i boarder (HG p.125: squadra di 4–12, "la composizione varia"): i roster li definisce il GM, T&D non inventa numeri. Regole in [Abbordaggio-High-Guard.md](Abbordaggio-High-Guard.md) §3.6–3.7, modello dati in [boarding-system-design.md](boarding-system-design.md) §4.1.

**Scope tecnico implementato:**

- `utils/boarders.js` — `createBoarder`, `validateBoarderData`, `mergeBoarderPatch`, `applyPersonalDamage` (Protection, AP, Effect 6+ min 1, END → overflow STR/DEX → altra, CR p.77), `getBoarderStatus` (derivato), `getParties` (fallback legacy), `countByStatus`, `getStackOrder`, `pickStackTarget` / `pickRandomMember` (HG pp.132–133), `getCasualtyStats` (soglie Morale Companion pp.6–7)
- `data/boarderPresets.js` — `NPC_EXPERIENCE` (CR p.92–93), `PERSONAL_ARMOUR` (CR p.100)
- `utils/boarding.js` — `BOARDER_CANISTERS` (Sand 8D CR p.171, Pebble 1DD HG p.38), `resolveBoarderCanisterCheck`, `rollBoarderCanisterDamage`
- `battleStore` — campo opzionale `boarding.parties { attacker[], defender[] }` e `canisterAttacks[]`; azioni `fireBoarderCanister`, `addBoarders`, `updateBoarder`, `removeBoarder`, `reorderBoarder`, `applyBoarderDamage` (un passo di undo ciascuna, log per colpo). Nessuna migrazione: i boarding precedenti si leggono con roster vuoti
- UI — `BoardingRosterPanel` (Contatto e Conflitto), `BoarderCanisterPanel` (solo Contatto), `BoarderForm`, `BoarderDamageForm`; Conflitto: scelta di chi spara, *Roll Stack Hit* e colpi mancati puntano un boarder reale; Sicurezza: riepilogo superstiti; battle report con sezione **Boarding**
- Test — Vitest per utils/store/componenti e `e2e/boarders.spec.js` (flusso completo)

**Interpretazioni** (il testo non le definisce): l'Effect del check Gunner non si somma al danno dei canister; la Protection si sottrae dopo il ×10 del pebble; il danno dei canister è fisso (nessun minimo 1 con Effect 6+); soglie Morale da 10 % di perdite; "attacking group" dei colpi mancati = gruppo di chi ha sparato.

### 13.7c Versione 2.15.1 — SEO: fallback HTML statico + JSON-LD ✅ COMPLETATA

**Problema:** l'HTML grezzo di `index.html` conteneva solo `<div id="root"></div>`; Googlebot (fase 1, download HTML) non trovava testo e il dominio, recente, non entrava nella coda di rendering JavaScript → zero pagine indicizzate.

**Scope tecnico implementato (solo `index.html`):**

- Markup semantico statico dentro `#root` (H1, descrizione, elenco funzionalità, link a `/field-manual.pdf`, `<noscript>`); `createRoot` lo sostituisce al mount
- JSON-LD `WebApplication` (`GameApplication`, gratuito) nel `<head>`
- Nessuna modifica a logica, store o UI; test invariati (1708 Vitest, 69 e2e)

### 13.7d Versione 2.15.2 — Mappa nitida su schermi HiDPI (#56) ✅ COMPLETATA

**Problema:** canvas mappa ed effetti dimensionati in pixel CSS → sfocati con `devicePixelRatio > 1` (schermi HiDPI, zoom browser).

**Scope tecnico implementato:**

- `components/map/hidpiCanvas.js` — backing store = dimensione CSS × dpr con contesto scalato; il disegno resta in pixel CSS; dimensione logica = `offsetWidth/Height`, mai `canvas.width/height`
- `effectRenderers.js` — glow via `setGlow` (`shadowBlur` ignora la trasformazione del contesto)
- Cambio dpr a runtime gestito con media query `resolution`
- Hit-testing e menu contestuali invariati
- Test — `hidpiCanvas.test.js`, `e2e/hidpi.spec.js` (1713 Vitest, 72 e2e)

### 13.8 Versione 1.6 — Range Massimo Armi ✅ COMPLETATA

**Problema:** le armi sparavano a qualsiasi distanza. CRB p.167 specifica esplicitamente che ogni arma ha un range massimo oltre il quale non può sparare.

**Scope tecnico implementato:**

- `data/weapons.js` — campo `maxRange` su ogni arma (CRB p.167–168, HG p.28); fix dati errati: Missile Rack 2D→4D, Railgun 4D→2D, Railgun traits `['AP']`→`['AP 4']`, Particle Beam traits rimosso `'AP'` erroneo (solo la barbette ha AP)
- `utils/combat.js` — `RANGE_ORDER` array, `isOutOfRange(maxRange, rangeBand)` funzione pura
- `useAttackSetup.js` — espone `outOfRange: boolean`
- `AttackModal` — badge `OUT OF RANGE` per arma; messaggio esplicativo range/distanza; ROLL ATTACK disabilitato se fuori portata
- 606 test (da 596) — +10 test `isOutOfRange`/`RANGE_ORDER`

### 13.8b Versione 1.9.4 — Basic Mode Completo ✅ COMPLETATA

**Modalità base operativa end-to-end:**

- `getEvasiveDM` fix — formula corretta `−pilotSkill` fisso (era `−pilotSkill × evasiveThrust`); CRB p.171
- `data/rangeBands.js` — esportati `RANGE_BAND_ORDER` (array ordinato) e `RANGE_BAND_MOVE_COST` (costo thrust per banda, CRB p.161)
- `battleStore` — aggiunto `rangeBands: {}` in stato; `addShip` inizializza coppie cross-faction a `'Very Long'`; `removeShip` ripulisce le entry; nuove azioni `setRangeBand(id1, id2, band)` e `applyBasicMovement(movingId, targetId, direction, movingThrust)`; `advancePhase` salta `movement` in basic mode; export/import include `rangeBands`
- `BasicManoeuvreModal` — nuovo modal per fase acceleration in basic mode: approach/flee, slider thrust, barra costo, override GM SET
- `ContextMenu` — voce `🧭 Manovra…` in fase `acceleration` + `combatMode === 'basic'`
- `BasicBattleView` — sezione DISTANCES con lista `RangeBandRow` per ogni coppia tracciata (pulsanti ▼/▲ GM override)
- `useAttackSetup` — legge `rangeBands` dallo store; `storedBand` sostituisce selezione manuale banda in basic mode
- `AttackModal` — mostra banda stored read-only se `storedBand` presente; nasconde selettore manuale; CONFIRM disabilitato se basic mode senza banda tracciata
- 666 test (+22 da 644) — `getEvasiveDM` corretti; 18 nuovi test basic mode in `battleStore.test.js` (addShip, removeShip, setRangeBand, applyBasicMovement, advancePhase basic)

### 13.8c Versione 1.12.0 — Missile Guidance + Audio ✅ COMPLETATA

- **Missile guidance** — `computeMissileGuidance` in `battleStore.resolveMovement`: ogni round i missili con `thrustRemaining > 0` aggiornano il proprio vettore puntando alla posizione predetta del target (`target.pos + target.vector`), fino a `MISSILE_GUIDANCE_THRUST = 10` hex/round di delta-v (MgT2e CRB p.162 — Thrust 10 missile standard). Senza thrust → deriva.
- **Effetti sonori procedurali** — `audioSynth.js` (sintesi Web Audio API), `useAudioEngine.js` (singleton + subscriber), `effectQueue.subscribeEffects`, `uiStore.audioEnabled` + `toggleAudio`, HUD 🔊/🔇.
- **Fix UX** — `ContextMenu`: Attack sempre visibile (disabled con reason se turret esauriti); `ActionModal`: ANOTHER ACTION resetta tutta la selezione.
- 674 test (+2 missile guidance)

### 13.8d Versione 1.12.1 — Conflict Resolution Fixes ✅ COMPLETATA

**Incompatibilità di stato navi — guard mancanti:**

- `detectDogfightGroups` — esclude navi con `inBoarding !== null` (fisicamente ancorate, non possono manovrare per ingaggio ravvicinato)
- `resolveMovement` `passingEncounters` loop — salta coppie dove almeno una nave è in abbordaggio (vettore effettivamente nullo produce falsi positivi in `segmentMinDistance`)
- `startDogfight` predicate — rifiuta qualsiasi partecipante con `inBoarding !== null` (doppia protezione dopo `detectDogfightGroups`)
- `BoardingSetupModal.canBoard` — esclude bersagli con `inDogfight !== null` (nave in micro-round dogfight non può ricevere boarding)
- `resolveMovement` — early return esplicito quando `combatMode === 'basic'`; il contratto della funzione è ora esplicito e protegge da regressioni future (in modalità base il movimento è gestito da `advancePhase` via range bands)
- 679 test (+5) — `useDogfightDetection`: 2 test `inBoarding` exclusion; `battleStore`: 3 test guard inBoarding/basic mode

### 13.8e Versione 1.12.2 — Bugfix In-App Testing ✅ COMPLETATA

- **`PassingAttackModal` single-fire** — aggiunto `firedA: false, firedB: false` all'encounter; `markPassingEncounterFired(id, side)` store action; auto-dismiss solo quando entrambi i flag sono `true`; pulsante `✓ FIRED` disabilitato dopo uso.
- **Audio intermittente** — `useAudioEngine` subscriber reso `async`; `await ctx.resume()` prima di schedulare audio node; previene silent-drop quando il browser auto-sospende `AudioContext` dopo ~30 s di inattività.
- **`MISSILE_GUIDANCE_THRUST` corretto da 3 a 10** — MgT2e CRB p.162: missile standard Thrust 10; con valore 3 i missili erano banalmente eludibili.
- 681 test (+2) — `PassingAttackModal`: flag assertions, auto-dismiss, disabled label; `battleStore`: missile guidance partial correction (target spostato a q:20 per produrre delta > 10).

### 13.8f Versione 1.13.0 / 1.13.1 — Token Shapes, Missile Tooltip, UI Fixes ✅ COMPLETATA

- **Ship token silhouettes** — 6 forme selezionabili per-placement in `AddShipModal`: `delta`, `needle`, `freighter`, `gunship`, `cruiser`, `capital`. Implementate come path Canvas in `shipTokenShapes.js`; ogni forma ha un detail-draw separato (bridge, cockpit, portholes). Salvate come `tokenShape` per-instance.
- **Missile hover tooltip** — `useMissileHover` (150 ms debounce) + `MissileTooltip` portal: launcher→target, thrust bar cyan→yellow→red. `hoveredMissile` in `uiStore`.
- **Phase advance guards** — `HUD.jsx`: setup richiede ≥ 1 nave; initiative richiede roll fatto; acceleration/attack/actions richiedono tutti gli attori serviti. Warning amber + `cursor-not-allowed`.
- **Effects canvas z-index** — `effectsCanvasRef` ha `zIndex: 1`; fix per `impact_burst`/`critical_flash` che apparivano sotto i token.
- **Battle log** — `w-1/3` (da full-width); footer `border-t` ripristinato.
- 686 test (+5 da 681 — `rangeBands` undo +1, phase guards +4). Poi 692 (+6 da 686 — `computeClampedDelta` ×4, `thrustTargeting` ×2, in 1.14.0 di seguito).

### 13.8g Versione 1.14.0 — Rubber-band Thrust Targeting ✅ COMPLETATA

- **`ThrustModal` sostituita** — interazione canvas diretta nella fase di accelerazione. Right-click → *Apply Thrust* → targeting mode: linea tratteggiata da nave a cursore (clampata a `thrustAvailable`), arancione a cap. Ghost a `pos + vel + delta` (next-round position); badge `cost/max`. Click conferma; ESC annulla.
- `hex.js` — `computeClampedDelta(targetHex, shipPos, thrustAvailable)` funzione pura esportata.
- `uiStore.js` — `thrustTargeting: { shipId } | null`; `startThrustTargeting` / `cancelThrustTargeting`; `'thrust'` rimosso da `ModalId`.
- `useMapInteraction.js` — accetta `mouseHexRef`; `onMouseMove` aggiorna hex; `onClick` conferma delta → `applyShipThrust` + `emitEffect('thrust_plume')`.
- `BattleMap.jsx` — crea `mouseHexRef`; ESC keydown → `cancelThrustTargeting`.
- `useCanvasRenderer.js` — Layer 3b `drawThrustTargeting` (linea, dot, ghost, linea inerziale, badge).
- `ContextMenu.jsx` — *Apply Thrust* → `startThrustTargeting` invece di `openModal('thrust')`.
- `ThrustModal.jsx` — non più importata né registrata in `MODAL_MAP`. Il file è mantenuto intenzionalmente: contiene la logica obstacle path warnings (banner giallo/arancio/rosso per asteroid field e gravity well) che era prevista per la fase vectorial. Il codice è dead ma non va rimosso — potrebbe essere riattivato o portato nel layer canvas in futuro. **Non eliminare.**
- 692 test (+6 da 686).

### 13.8h Versione 1.15.0 — Missile Impact Resolution ✅ COMPLETATA

- **`MissileImpactModal`** — quando un salvo raggiunge l'hex del bersaglio nella fase movimento, viene consumato e aggiunto a `pendingMissileImpacts: []` nello store. La modale apre automaticamente con flusso a 2 step (v1.20.1+): **Step 1** — attack roll 2D6 + DM+1/missile + DM+2 Smart ± Evasive Action vs 8+; Effect < 0 → miss, dismiss. **Step 2** — danno: `max(0, 4D6 − armour) × min(Effect, count)` (singolo proiettile, non count×4D6). *APPLY DAMAGE* chiama `applyDamage`; *MISS/INTERCEPTED* fa dismiss. Impatti multipli risolti in sequenza (pending count visibile). Target rimosso via undo → auto-dismiss. Stato resettato tra impatti via `useEffect([impact.id])`.
- `battleStore.js` — `pendingMissileImpacts: []` in state e `resetBattle`; rilevamento impatto in `resolveMovement` (missile.position == target.position post-movimento); `dismissMissileImpact(id)`.
- **Durata animazione movimento** — `MOVEMENT_ANIM_DURATION_MS` aumentato da 600 ms a 2000 ms per dare al GM il tempo di seguire il movimento simultaneo.
- 692 test (invariati — test guidance refactored: verifica `pendingMissileImpacts` invece di missile sopravvissuto).

### 13.8l Versione 1.15.4 — Missile impact recovery + phase block ✅ COMPLETATA

- **Recovery dal battle log** — log entry di impatto include `details: { recoverable: true, impact: { launchedBy, target, count, type } }`. Nel `BattleLog` ogni entry con `details.recoverable` mostra un pulsante ↩ amber; click chiama `reopenMissileImpact(impact)` che ri-accoda l'impatto in `pendingMissileImpacts` via `uuidv7()`. Funziona anche dopo reload (log persisto, `pendingMissileImpacts` transient).
- **Phase advance block** — `canAdvancePhase` (HUD) restituisce `false` se `pendingMissileImpacts.length > 0`; messaggio specifico `"Resolve N pending missile impact(s) first."`; badge `⚡ N impacts unresolved` pulsante (amber, `animate-pulse`) sempre visibile nell'HUD quando ci sono impatti irrisolti.
- 692 test (invariato).

### 13.8k Versione 1.15.3 — MissileImpactModal dice roll ✅ COMPLETATA

- **Pulsante 🎲 nella `MissileImpactModal`** — pulsante inline affianco al campo danno; chiama `rollDice(count × DICE_PER_MISSILE, 6)` e popola il totale automaticamente. L'input manuale rimane per override con dadi fisici. Import `rollDice` aggiunto alla modale.
- 692 test (invariato).

### 13.8j Versione 1.15.2 — Missile impact token + sound ✅ COMPLETATA

- **Bug**: il token missile spariva istantaneamente all'impatto (rimosso dal `set()` sincrono prima dell'animazione) e nessun suono veniva emesso. `emitEffect` non era importato in `battleStore.js`.
- **Fix**: i missili impattati vengono inclusi nello store insieme ai sopravvissuti durante i 2 s di animazione (si vedono muoversi verso il target). Il `setTimeout` callback rimuove i token, aggiunge `pendingMissileImpacts` e chiama `emitEffect('impact_burst')` per ogni salvo. Import `emitEffect` aggiunto a `battleStore.js`.
- 692 test (invariato — assert aggiornato: missile presente subito dopo `resolveMovement`, assente dopo `vi.runAllTimers()`).

### 13.8i Versione 1.15.1 — MissileImpactModal deferred ✅ COMPLETATA

- **Bug**: la modale `MissileImpactModal` compariva durante l'animazione di movimento (2 s), coprendo la mappa. La guardia `if (movementAnimation) return null` non funzionava per cross-store tearing: Zustand v5 usa `useSyncExternalStore` per store separato; React poteva renderizzare il componente con `pendingMissileImpacts` aggiornato ma `movementAnimation` ancora `null` tra i due `set()` sincroni.
- **Fix**: `resolveMovement` rimuove `pendingMissileImpacts` dal `set()` sincrono; gli impatti vengono aggiunti via `setTimeout(animDuration + 100 ms)` dopo la fine dell'animazione. `MissileImpactModal` elimina la guardia `movementAnimation` e l'import `useUiStore`. Test aggiornato con `vi.useFakeTimers()` / `vi.runAllTimers()`.
- 692 test (invariato).

### 13.9 Ostacoli Ambientali ✅ COMPLETATA (v1.24.0–1.24.2)

Asteroid field (light/dense), debris field, gravity well, nebula — sistema opzionale, non-RAW, vectorial only.
Vedi [obstacles-system-design.md](obstacles-system-design.md) per la specifica completa.

### 13.10 Versione 2.0 — Roadmap

#### 13.10.1 Scale Mappa Discrete (v2.0.0) ✅ COMPLETATA

3 livelli nominati (CLOSE 2.5× / TACTICAL 1.0× / STRATEGIC 0.45×) con transizione animata 250ms ease-in-out via `requestAnimationFrame`. Pulsanti C/T/S in basso a destra del canvas; shortcut tastiera 1/2/3 (disabilitati quando un modal è aperto). Centro canvas ancorato durante l'animazione. Scroll-wheel continua a funzionare in free-zoom (deseleziona il livello attivo). Puramente presentazionale — nessun impatto su store o matematica hex.

Dettagli design: `doc/discrete-zoom-design.md`.

#### 13.10.2 Resoconto Battaglia in PDF (v2.0.0) ✅ COMPLETATA

**Componente**: `BattleReportModal.jsx` — chiave MODAL_MAP `battleReport`, `variant="dialog"`, `width="max-w-4xl"`

**Trigger**: pulsante `⎙ Report` in `TopRightControls` (`App.jsx`) → `openModal('battleReport')`

**Dati da store**:

| Campo | Store | Descrizione |
| --- | --- | --- |
| `ships[]` | battleStore | Roster navi — stato finale al momento della stampa |
| `log[]` | battleStore | Cronologia eventi del combattimento |
| `round` | battleStore | Round corrente |
| `combatMode` | battleStore | `'vectorial'` \| `'basic'` |

**Struttura contenuto** (id `battle-report-print` per CSS `@media print`):

| Sezione | Contenuto |
| --- | --- |
| Header | "THRUST & DRIFT / BATTLE REPORT", data corrente, round, modo combattimento |
| Ship Roster | Tabella: Vessel · Faction · Hull (cur/max) · Criticals (system + severity) · Status (Active/WRECK) |
| Battle Log | Entries raggruppate per round; per round: Phase · Messaggio |

**Print mechanism**:

- Pulsante `⎙ Print / Save PDF` → `window.print()`
- `@media print` in `App.css`: `body * { visibility: hidden }` + `#battle-report-print { position: fixed; top:0; left:0; background:white; color:#111 }` + override selettivo dei colori semantici via attributi `data-print-accent / data-print-red / data-print-green`
- Zero dipendenze aggiuntive

#### 13.10.3 Community Fixes Batch 1 (v2.0.1) ✅ COMPLETATA

Fix prioritari emersi dal feedback Reddit post-lancio v2.0.

**REQ-09 — Valori skill negativi** (`ShipProfileForm.jsx`)

Input skill equipaggio: `min` abbassato da `0` a `-3`; clamp aggiornato da `Math.max(0, …)` a `Math.max(-3, …)`. Consente la rappresentazione di penalità attributo o mancanza di training (MgT2e CRB p.9: skill −3 = non addestrato con penalità DEX).

**REQ-10 — Equipaggio monoposto** (`ActionModal.jsx`)

`getActionsForMember` ora accetta `assignments` come secondo parametro. Un membro assegnato esplicitamente a un ruolo (es. `sensors: 'crew-solo'`) può eseguire le relative azioni anche con skill = 0 (nessun DM bonus ma azione disponibile). Prima un solo pilota senza skill `sensors > 0` non poteva eseguire Sensor Lock né EW. La logica è: `if (skillLevel === 0 && !isAssigned) return []`.

**REQ-12 — Relitti esclusi dalla lista target** (`useAttackSetup.js`)

`enemies` filtrato con `!s.isDestroyed`: le navi distrutte non compaiono più nella target list dell'Attack Modal.

**REQ-05 — Scala esagoni documentata** (Field Manual §3.2 + HelpScreen)

Aggiunta sezione §3.2 Hex Scale: 1 hex = 648 km *(TC 2024, p.171)*; tabella distanze per range band (SHORT ≤ 1.296 km · MEDIUM ≤ 9.720 km · LONG ≤ 24.624 km · VERY LONG ≤ 49.896 km).

- 1121 test Vitest (+7 rispetto a v2.0.0: 5 `ActionModal.test.jsx` per REQ-09/REQ-10, 2 `AttackModal.test.jsx` per REQ-12).
- 26 e2e Playwright (+4: `e2e/batch1-fixes.spec.js` — 4 test REQ-09 sul form skill input).

#### 13.10.4 Community Feature Batch 2 (v2.1.0) ✅ COMPLETATA

Feature UX emerse dal feedback Reddit post-lancio v2.0, più un bug interno.

**REQ-02 — Anello highlight current actor** (`tokenRenderers.js`, `useCanvasRenderer.js`)

Il token dell'attore corrente nell'ordine d'iniziativa mostra un anello cyan pulsante durante le fasi Acceleration, Attack e Actions. Implementato in `drawShipToken` come cerchio aggiuntivo con animazione via `sin(Date.now() / 400)` mappata su opacità 0.4–1.0 e raggio 0–4px. `useCanvasRenderer` passa `isCurrentActor` a `drawShipToken`. Aggiornamento del canvas via `requestAnimationFrame` continuo quando ci sono attori da evidenziare.

**REQ-04 — PhaseTracker click → centra mappa** (`PhaseTracker.jsx`, `uiStore.js`, `useMapInteraction.js`)

I nomi nave nel PhaseTracker sono ora `<button>` invece di span statici. Click → `setCenterRequest(ship.pos)` su `uiStore`. `useMapInteraction` legge `centerRequest` in un `useEffect` e aggiorna `offset.current` per centrare il canvas su quella posizione hex. Corretto contestualmente un bug TDZ: l'`useEffect` che legge `centerRequest` era posizionato prima della dichiarazione `const` delle stesse variabili, causando un crash JavaScript alla prima inizializzazione della mappa.

**REQ-07 — Label tipo mount** (`ShipDetailModal.jsx`)

`ShipDetailModal` calcola il numero di armi per slot e mostra "Single Turret" / "Double Turret" / "Triple Turret" accanto al badge dello slot. Nessun impatto sui calcoli meccanici. Usato anche come base per la futura meccanica di attacco combinato (REQ-14, v2.3.0).

- 1126 test Vitest (+5 rispetto a v2.0.1: `batch2-features.spec.js` — 3 per REQ-07 mount labels, 2 per REQ-04 PhaseTracker buttons).
- 31 e2e Playwright (+5: `e2e/batch2-features.spec.js`).

---

#### 13.10.5 Community Feature Batch 3 (v2.2.0) ✅ COMPLETATA

Feature batch da feedback post-lancio v2.0 (Reddit/CotI), più un bug RAW e un fix store.

| REQ | Feature | File principali |
| --- | ------- | --------------- |
| REQ-08 | Point Defence spostato all'impatto (CRB p.173) | `MissileImpactModal.jsx` — sezione PD prima del tiro d'attacco; `AttackModal.jsx` — rimossa sezione PD da ReactionsPanel per missili |
| REQ-11 | AUTO-ASSIGN in CrewAssignmentModal | `CrewAssignmentModal.jsx` — bottone che assegna il membro con skill più alta per ogni ruolo e slot gunner; supporto mono-crew |
| REQ-13 | Initiative carry-over round 2+ (CRB p.165) | `battleStore.js` — `buildNextRoundState` controlla `shipAddedThisRound`; `HUD.jsx` — bottone ↺ GM override in fase Acceleration. **Nota RAW gap:** il CRB non specifica il comportamento per navi aggiunte mid-battle; house rule applicata: full re-roll il round successivo. |

**Fix contestuale:**

- `battleStore.js` `resetBattle` non resettava `shipAddedThisRound` — causava leak di stato tra sessioni.

**Test coverage — Batch 3:**

- 57 nuovi test unitari (`battleStore.test.js`, `HUD.test.jsx`, `CrewAssignmentModal.test.jsx`, `MissileImpactModal.test.jsx`)
- 8 test Playwright e2e (`e2e/batch3-features.spec.js`)
- Totale suite: **1178 test Vitest** · **32 test Playwright e2e**

---

## 14. Note per lo Sviluppo

### 14.1 Regola Critica: Thrust su Griglia Hex

Su griglia hex, il Thrust si distribuisce tra le 6 direzioni cardinali. Il vincolo corretto è:

```javascript
hexDistance({q:0, r:0}, thrustDelta) <= thrustAvailable
```

**Non** usare `Math.abs(dq) + Math.abs(dr)` (quella è distanza Manhattan, non hex).

### 14.2 Ordine Fasi

- Fase Accelerazione: ordine **INVERSO** all'iniziativa (chi ha iniziativa più bassa agisce per primo)
- Fase Attacco e Azioni: ordine **DIRETTO** (chi ha iniziativa più alta agisce per primo)
- Fase Movimento: **simultanea** (tutte le navi si muovono nello stesso istante)

### 14.3 Evasive Action

L'Evasive Action è una **Reaction** dichiarata durante la Fase di Attacco, non pre-dichiarata in Accelerazione *(CRB p.171)*.

```text
Costo:   1 thrust point per attacco schivato
DM:      -(pilot_skill) fisso per attacco — il thrust determina quanti attacchi si possono schivare (CRB p.171)
Fonte:   thrust non usato per il movimento in questo round
Reset:   evasiveThrust si azzera a inizio round successivo
```

Il pannello Reactions appare in AttackModal (Step 1 Config) non appena arma e bersaglio sono selezionati. Il difensore usa un toggle (non uno stepper): o spende 1 thrust per schivare quell'attacco, o non lo fa. Più attacchi nello stesso round possono essere schivati spendendo 1 thrust ciascuno, fino ad esaurimento.

### 14.4 Missili — Meccanica

Al lancio il missile eredita il vettore attuale della nave. Ogni round, nella fase movimento, il missile:

1. Spende fino al suo Thrust rating verso il bersaglio (aggiornando il proprio vettore)
2. Si muove del proprio vettore
3. Scala `thrustRemaining` di 1

Se `thrustRemaining` raggiunge 0 prima dell'impatto, il salvo manca. Se raggiunge la casella del bersaglio (o adiacente), si risolve l'impatto.

**Implementazione guidance (v1.12.0):**

`computeMissileGuidance(missile, targetShip)` in `battleStore.js`:

- Punta alla posizione predetta del target: `targetNext = hexAdd(target.position, target.vector)`
- Calcola il vettore ideale: `ideal = targetNext - missile.position`
- Calcola il delta rispetto al vettore corrente; lo scala a `MISSILE_GUIDANCE_THRUST = 10` hex/round massimo (MgT2e CRB p.162 — Thrust 10 missile standard)
- Con `thrustRemaining = 0` o target assente → vettore invariato (deriva)

---

### 14.5 Versione 1.18.0 — BasicBattleView Bento + Contrast + Manoeuvre ✅ COMPLETATA

- **WCAG AA contrast** — testo secondario `text-slate-500`/`text-slate-600` alzato a `text-slate-400` in 32 file componenti (rapporto 5.4:1 vs 4.5:1 soglia AA); `text-slate-600` mantenuto solo per disabled/placeholder.
- **ShipTooltip esteso** — `ShipTooltip.jsx` aggiunge: "Sensor Lock → [nome]" con DM, "Locked by [nome]", "⚡ N× missile inbound" per missili in volo verso questa nave. Selettori Zustand aggiunti: `missiles`, `ships` (per nome locker).
- **`countMissileRacks` estratto** — da funzione privata in `battleStore.js` a named export in `utils/combat.js`; condivisa da store e `BasicBattleView` senza circular dep.
- **ShipBentoCard** — sostituisce `ShipCard` in `BasicBattleView`: zona A (Header: nome + badge: `☠ WRECK` / `DOGFIGHT` / `BOARDING` / `EVA N` / `LOCKED`), zona B (HullBar + hull/max + ini), zona C condizionale (sensor lock, locked-by, inbound per launcher, launched per target, torrette reloading, critical hits, ammo). Grid `1→2→3 colonne`.
- **Autosave gap** — `hasSignificantChange` in `useAutosave.js` aggiunto `prev.rangeBands !== next.rangeBands`; cambio banda in basic mode ora persiste su IndexedDB.
- **BasicManoeuvreModal semplificato** — rimosso slider "target contribuisce thrust"; ogni nave agisce autonomamente nel proprio turno; `applyBasicMovement` perde il parametro `targetThrust`; test bidirectionality rimosso.
- 709 test (+9 da 700).

### 14.6 Versione 1.18.1 — Acceleration Phase Actor Order Fix ✅ COMPLETATA

- **`advanceActor` order mismatch** — `advanceActor` in `battleStore.js` iterava `initiativeOrder` in avanti; HUD e ContextMenu usano `[...initiativeOrder].reverse()` per la fase di accelerazione. L'indice puntava a navi diverse: nave distrutta come attore corrente, nave viva saltata silenziosamente. Fix: `advanceActor` legge `phase` dallo store e applica la stessa inversione quando `phase === 'acceleration'`.
- 709 test (invariati).

### 14.8 Versione 1.19.0 — WCAG AA Contrast + Emoji Icon System ✅ COMPLETATA

- **WCAG AA contrast** — tre passate: `disabled:opacity-60/50` → colori espliciti su pulsanti colorati; `text-slate-500/600` → `text-slate-400` (≥ 6.2:1 su `slate-950`) in 28 file JSX; `text-slate-700` → `text-slate-400`. `text-slate-400` è il minimo per qualsiasi testo visibile.
- **Sci-fi emoji icon system** — sostituiti tutti i glyph non-emoji con emoji tematiche in 26 file JSX e documentazione: `⚠→🚨`, `⚔→⚔️`, `✓→✅`, `↺↻→🔄🌀`, `⟲↷→↩️↪️`, `⌂→🏠`, `✦→✨`, `▼▲→⬇⬆`, `←→⬅️`.
- 815 test (invariati).

### 14.9 Versione 1.20.0 — Weapons Expansion ✅ COMPLETATA

- **11 nuove armi** (HG pp.28–31): Fusion Gun, Plasma Gun, Ion Cannon, Torpedo, Missile Barbette, Pulse/Beam/Particle/Fusion/Plasma/Railgun Barbette. Tutti i barbette: `damageMultiple: 3`.
- **AP trait**: `effectiveArmour = max(0, armour − getApValue(traits))`; valori: Railgun 4, Fusion Barbette 3, Plasma Barbette 2, Railgun Barbette 5.
- **Barbette ×3**: `netDamage = max(0, roll + Effect − effectiveArmour) × 3` — dopo armatura.
- **Ion Cannon**: nessun danno scafo; applica `ionPenalty` (2D6) per 1 round (D3 round se Effect ≥ 6); `buildNextRoundState` decrementa `ionRoundsLeft`, azzera `ionPenalty` a 0. Canvas: Ion burst (ring blu one-shot) + Ion aura (ring pulsante persistente).
- **Torpedo**: 6D per torpedo, 3/barbette, token rosso, guided (Smart trait).
- **Missile Barbette**: 5 missili fissi per salvo, 25 canister totali.
- **Sandcaster ammo tracking**: 20 canister/slot; decrementato da `spendSandAmmo`; visualizzato su bento card, ShipDetailModal, ShipTooltip.
- **ShipInstance** aggiornato: `ionPenalty`, `ionRoundsLeft`, `missileAmmoTotal`, `sandAmmoTotal`, `isDestroyed`, `inDogfight`, `inBoarding`, `thrustPenalty`.
- **MissileToken.type**: `'Standard' | 'Torpedo'`.
- 815 test (+106 da v1.19.0).

### 14.10 Versione 1.20.1 — Missile Impact RAW Fix ✅ COMPLETATA

- **Formula danno corretta** (CRB p.173): la vecchia formula `max(0, count×4D6 − armour)` era sbagliata. Formula RAW: `max(0, 4D6 − armour) × min(Effect, count)`.
- **Attack roll all'impatto**: CRB p.173 IMPACT richiede un roll 2D6 al momento dell'impatto (non al lancio). DMs: +1/missile (salvo size) + +2 (Smart) ± Evasive Action. Effect < 0 → miss.
- **Evasive Action in MissileImpactModal**: se il target ha thrust disponibile, il GM può dichiarare Evasive Action prima del roll; chiama `spendReactionThrust(target.id, 1)`, applica DM −Pilot (CRB p.171).
- **Flusso two-step**: Step 1 (attack roll) → Step 2 (damage). `useEffect([impact.id])` resetta lo stato locale tra salve consecutive.
- **`computeMissileAttackDM` / `computeMissileImpactDamage`** estratte in `combat.js` come pure functions.
- 830 test (+15 da v1.20.0): 8 casi `computeMissileAttackDM`, 8 casi `computeMissileImpactDamage` — salvo DM, Smart, evasione, effect=0, cap effect/count, armour>roll.

### 14.11 Versione 1.20.2 — Basic Mode Manoeuvre Fix ✅ COMPLETATA

- **`RANGE_BAND_MOVE_COST` sostituito con costo piatto 1**: la costante usava distanze hex (`Very Long=25`, `Distant=50`) → pulsante APPLY MANOEUVRE sempre grigio per thrust normale. Sostituito con `BAND_CHANGE_COST = 1` per round per cambio di banda (CRB p.161 non-vectorial mode).

### 14.12 Versione 1.20.3 — Rules Fixes (CotI) ✅ COMPLETATA

- **Sensor Lock DM flat +2** (CRB p.172): `applySensorLock` accettava `dmBonus` dallo Effect del roll. CRB p.172: "gain DM+2 until the sensor lock is broken." `sensorLockDM` ora sempre 2. Parametro rimosso da store, ActionModal, crewActions.
- **Reverse initiative Acceleration: solo vectorial** (TC p.174): l'ordine inverso era applicato a entrambi i modi. TC p.174 è specifico per vectorial; basic mode usa ordine normale (CRB p.164). Gating `combatMode === 'vectorial'` in `HUD`, `PhaseTracker`, `ContextMenu`, `advanceActor`.
- **Citazione CRB p.161 → TC p.174**: tutti i commenti sul reverse initiative corretto.
- 832 test (+3 sensore lock flat).

### 14.26 Versioni 1.24.0–1.24.2 — Obstacles System + UX Polish ✅ COMPLETATA

- **v1.24.0 — Obstacles system**: `utils/obstacles.js` (spatial queries, movement budget 2pt/field hex, cover DM); `battleStore` esteso con `addObstacle/removeObstacle/updateObstacle`, `toggleObstaclesEnabled` (phase guard: solo setup, immutabile dopo), `resolveMovement` obstacle-aware, `pendingObstacleCollisions`; `obstacleRenderers.js` + layer 1b canvas (spatial hash `useMemo`); `ObstacleCollisionModal` (pilot check + danno 2-step); `PlaceObstacleModal` + context menu edit/remove; HUD toggle; `obstacleCoverDM` in `useAttackSetup`; sensor lock disabilitato in nebula (`ActionModal`); path warnings `ThrustModal`; export/import. 1050 test.
- **v1.24.1 — UX Polish**: pulsante `?` in `TopRightControls` (App.jsx) apre HelpScreen come dialog modale — accessibile durante la sessione senza lasciare la battaglia; `HelpScreen` riceve prop `onBack` opzionale; abbreviazione tipo ostacolo fissa al centro hex (`AST`/`AST-D`/`DEB`/`NEB`); lint cleanup.
- **v1.24.2 — Legend carousel**: sezione "Obstacles ✦" in `LegendModal` con 5 icone SVG per tipo/sottotipo (Asteroid Light/Dense, Debris, Gravity Well, Nebula); fill/stroke/dash identici al canvas renderer; sempre visibile.

### 14.27 Versione 1.24.3 — i18n + Playwright E2E ✅ COMPLETATA

- **i18n — DogfightNotificationModal**: 3 stringhe italiane residue tradotte ("Thrust libero" → "Thrust free"; "FUGGITIVO EVADE" → "EVADER ESCAPES"). UI completamente in inglese.
- **Playwright e2e scripts** — `playwright/test-dogfight.mjs`, `playwright/test-boarding.mjs`, `playwright/test-obstacles.mjs`: script headless (Chrome) per test manuali dei sistemi principali. Non integrati in Vitest; eseguiti con `node playwright/test-*.mjs` con dev server attivo.
  - **Dogfight**: DogfightNotificationModal → HUD tracker → DogfightRoundModal → pilot check → probe exclusion fase attack.
  - **Boarding**: BOARD via context menu (ships a hex (5,3)/(6,3)) → BoardingSetupModal → ContactModal → ConflictModal → OutcomeModal; probe re-board assente per navi `inBoarding`.
  - **Obstacles**: piazzamento → canvas thrust targeting (start/ESC) → movement collision (2500ms wait per setTimeout interno) → nebula sensor lock in ActionModal → rimozione.
- **Finding — ThrustModal.jsx dead code**: il file esiste ma non è nel `MODAL_MAP` di `App.jsx` e non è importato da nessun componente. Le obstacle path warnings (`obstacleWarning: 'field'|'gravity_approach'|'gravity_collision'`) non vengono mai mostrate. Il thrust usa esclusivamente il canvas targeting (`thrustTargeting` in uiStore + `drawThrustTargeting` in `useCanvasRenderer`). Da discutere prima di integrare.

### 14.25 Versione 1.23.1 — Threshold Armour Crit Fix ✅ COMPLETATA

- **BUG — Threshold Armour crits non riducevano `profile.armor`**: il path Sustained Damage in `applyDamage` chiamava `addCriticalHit` per i critici Armour ma non applicava l'effetto di riduzione. Fix: aggiunto handling per `armour_reduce_fixed`, `armour_reduce_d3`, `armour_reduce_xd` nel loop threshold, con `_skipHistory: true` per evitare entry extra nell'undo stack. `reduceArmour` refactored da `wh()` a pattern `_skipHistory` esplicito. *(CRB p.169–170)*
- Segnalato da CotI — confermato con CRB p.169.
- 962 test (+2: threshold Armour crit riduce armor, clamp a 0).

### 14.24 Versione 1.23.0 — Reddit Bug Fixes ✅ COMPLETATA

- **FIX-01 — Banner `⚠ MANUAL` per critici descrittivi**: `AttackModal` mostra un banner amber quando `effect.mechanic === 'descriptive'` (Sensors, Fuel Tank, Weapons, Bridge, Power Plant). Nessun effetto automatico viene applicato — il GM deve farlo manualmente.
- **FIX-02 — Repair System scala con severity**: `repairDifficulty(severity)` in `ActionModal` restituisce Average 8+ (Sev 1–2), Difficult 10+ (Sev 3–4), Very Difficult 12+ (Sev 5–6). Precedentemente fisso a 8+. *(CRB p.167)*
- **FIX-03 — Selector critico in Repair**: `ActionModal` mostra un dropdown con tutti i critici attivi; `repairCritical(shipId, critIndex)` accetta l'indice — non rimuove più sempre il primo. Difficoltà aggiornata dinamicamente al critico selezionato.
- **FIX-04 — Ammo missili detratta con intercettazione totale PD**: `handleAllIntercepted` in `AttackModal` chiama `spendMissileAmmo(attackerId, originalCount)`. Nuova store action `spendMissileAmmo` (senza wh, non undoable — PD non è un'azione ship). Precedentemente il turret veniva segnato come fired ma l'ammo restava intatta.
- **FIX-05 — Power = 0 blocca armi e sensori**: `useAttackSetup` svuota `availableWeaponsFiltered` quando `currentPower ≤ 0`; `AttackModal` mostra banner rosso `⚡ POWER OFFLINE`. `ActionModal` disabilita sensor actions (Sensor Lock, EW, Counter Missile) con label `⚡ power offline`. *(HG p.30)*
- **FIX-06 — Leadership bonus dura esattamente 1 round**: `applyInitiativeBonus` salva in `initiativeBonusNextRound` (nessun effetto nel round corrente). `buildNextRoundState` applica il bonus a `ship.initiative`, ri-ordina `initiativeOrder`, imposta `initiativeTemporaryBonus`, azzera `initiativeBonusNextRound`. Al boundary successivo sottrae, ri-ordina di nuovo e azzera `initiativeTemporaryBonus`. `PhaseTracker` mostra badge `↑ini` amber. *(CRB p.166)*
- **FIX-07 — Display ion power migliorato**: `ShipDetailModal` e `ShipTooltip` mostrano `−N PWR · Xr remaining`; aggiungono suffisso `OFFLINE` quando `currentPower ≤ 0`.
- 960 test (+18 rispetto a v1.22.3 dopo coverage fill: critIndex, spendMissileAmmo ×3, applyInitiativeBonus FIX-06 ×4 + initiativeOrder re-sort; subscribeEffects ×5, hoveredShip/Missile/toggleAudio ×7, io export DOM ×6).

### 14.23 Versione 1.22.3 — Test Coverage + IEEE-754 Fix ✅ COMPLETATA

- **`extraEnemyDM` IEEE-754 -0**: `-(Math.max(0, 0))` restituiva `-0`; `toBe` usa `Object.is` che distingue `-0` da `0`. Fix: `enemies.length > 1 ? 1 - enemies.length : 0`.
- Test coverage gaps riempiti: `dexDM` in `rollDogfightPilot`; suite complete per `freeThrust`, `computeShipDMs`, `bestPilot`, `escapeCheckTotals`; `dogfightDM` in `rollAttack`.
- 933 test (+26 rispetto a v1.22.2).

### 14.22 Versione 1.22.2 — MANIFESTO + Doc ✅ COMPLETATA

- `MANIFESTO.md` — filosofia e motivazioni del progetto (versione inglese + italiana).
- Linkato da `README.md` sopra il subtitle.
- 907 test (invariato).

### 14.21 Versione 1.22.1 — Weapon Picker Fix + Label Rename ✅ COMPLETATA

- **Ion Cannon nel weapon picker**: rimosso flag `barbetteOnly: true`; il picker non filtra per mount type. Ion Cannon (barbette, 2D×10) e Ion Cannon Bay S/M/L selezionabili da qualsiasi weapon slot — la scelta del mount è discrezione del GM.
- **Rename Turret → Weapon in tutti i label UI**: ship profile form (`Weapon 1`, `max 3 weapons`, `Remove weapon slot`), ship detail sheet (`Weapon {n}:`), crew assignment (`Gunner (W{n})`), context menu (`All weapons fired`), HelpScreen, field manual (`W1`, `W2…`, `per-slot firing limit`). Termini RAW invariati (`Gunner (turret)`, `Reload Turret`, `triple turret`).
- **ESLint cleanup**: hook condizionali corretti (`useMemo`/`useEffect` spostati prima degli early return in `ActionModal` e `DogfightNotificationModal`); import/var inutilizzati rimossi; eslint-disable stale rimossi; `phase` aggiunto ai deps di `useCanvasRenderer` (bugfix reale: canvas non si ridisegnava al cambio fase); `pendingMissileImpacts` aggiunto ai deps di `HUD.handleAdvancePhase`.
- 907 test (invariato — nessuna nuova meccanica).

### 14.20 Versione 1.22.0 — Ion Weapons Power Stat ✅ COMPLETATA

- **Ion Cannon** disponibile nel weapon picker; mount type barbette per HG p.30 RAW.
- **Ion Cannon Bay** S/M/L aggiunte: Small 6D×10/Medium 8D×20/Large 10D×100; selezionabili nel picker.
- Tutti i weapon Ion: `ignoresArmour: true`; `damageMultiple` ora è il multiplo effettivo (barbette ×10, bay per HG p.31).
- **ShipProfile**: nuovi campi `maxPower`, `computerBandwidth`, `hardened`; visibili in ShipProfileForm sezione Power Plant.
- **ShipInstance**: nuovi campi `basePower`, `currentPower`, `ionPowerReduction`, `ionRoundsLeft`, `baseBandwidth`, `currentBandwidth`, `bandwidthReduction`, `hardened`.
- **`computeIonThrustEffect(baseThrust, currentPower, maxPower)`** in `combat.js`: `floor(baseThrust × currentPower / maxPower)`; capped a `baseThrust`.
- **`applyIonDamage`**: riduzione Power e bandwidth additiva; `ionRoundsLeft = max(existing, new)`; guard `hardened` → no-op.
- **Computer bandwidth** (FAQ HG 2022 p.1): stessa riduzione Power dedotta da `currentBandwidth`; quando ≤ 0 e `baseBandwidth > 0` → DM-2 a tutti gli attacchi (COMMS DOWN).
- **`buildNextRoundState`**: guard su `ionCurrent > 0` (fix BUG-001 reale — pre-decrement) per ripristino Power/bandwidth.
- **IonDamageStep** generalizzata: legge `weapon.damageDice` e `weapon.damageMultiple` — nessuna logica hardcoded per mount type.
- UI: badge ION NR, status row `⚡ ION NR — −X PWR · COMMS DOWN` in BasicBattleView; Power bar + bandwidth warning in ShipTooltip; righe Power/bandwidth in ShipDetailModal.
- 907 test (+34 rispetto a v1.21.0: 12 battleStore, 6 combat, 7 weapons, 9 aggiornamenti test UI e battleStore esistenti).

### 14.19 Versione 1.21.0 — Reddit Bug Fixes + Point Defence Active Intercept ✅ COMPLETATA

- **BUG-001 — Ion Cannon penalty attivo per la durata sbagliata**: `buildNextRoundState` usava `ionNext` (post-decrement, già 0 con `ionRoundsLeft = 1`) per decidere se mantenere `ionPenalty`, azzerandolo un round in anticipo. Fix: controllare `ionCurrent > 0` (pre-decrement). La penalità rimane ora attiva per l'intero round in cui `ionRoundsLeft` scende a 0.
- **BUG-002 — Repair Engineer non ripristinava Armour stat**: `repairCritical` ricalcolava `thrustPenalty` (M-Drive) ma non ripristinava `profile.armor` quando il critico rimosso era Armour. Fix: `addShip` ora registra `baseArmor: profile.armor ?? 0`; `repairCritical` ripristina `profile.armor` a `baseArmor` se `removed.system === 'Armour'`.
- **BUG-003 — Leadership bonus assente dal preview initiativa**: `previewTotal` in `InitiativeModal` non includeva `ship.initiativeBonusNextRound`, mostrando un totale inferiore al reale. Fix: aggiunto il bonus al calcolo del preview. La logica di store e roll era sempre corretta.
- **FEAT-001 — Point Defence Active Intercept**: nuova modalità nel turno di attacco — selezionare un laser turret + un salvo nemico in volo → pulsante INTERCEPT apre `MissilePdStep` (stessa formula PD reaction: 2D6 + Gunner + laser bonus). Effect missili distrutti; salvo rimosso se count ≤ 0. Nuova store action `interceptMissileSalvo`. `AttackConfigStep` filtrato per laser weapon + salvo target; mutually exclusive con target nave. `inFlightHostileMissiles` calcolato dal faction del launcher.
- 873 test (+16: BUG-001 ×3, BUG-002 ×4, BUG-003 ×2, FEAT-001 ×8 + coverage gaps ×2 — 1 existing test corrected).

### 14.18 Versione 1.20.9 — Mid-Battle Ship Initiative Fix + Range Band Rings ✅ COMPLETATA

- **Navi piazzate mid-battle non entravano nell'initiative order**: `addShip` aggiungeva la nave a `ships` ma non a `initiativeOrder`. Le navi piazzate dopo il roll initiative venivano skippate in Acceleration/Attack/Actions. Fix: `addShip` appende l'ID alla fine di `initiativeOrder` se non è vuoto (initiative 0, ultimo in ordine). Nota: il CRB non prevede questa casistica (RAW gap); il comportamento è una house rule.
- **Range band rings sul canvas vettoriale**: selezionare una nave disegna 4 esagoni tratteggiati cyan centrati sulla nave, marcando i confini esterni di SHORT (2 hex), MEDIUM (15 hex), LONG (38 hex), VERY LONG (77 hex). Vertici calcolati dagli assi assiali `(±N, 0)`, `(±N, ∓N)`, `(0, ±N)` scalati al confine di banda `maxDistance + 0.5`. Label su pill scuro alla cima di ogni esagono. Hidden durante thrust targeting. Implementato in `drawRangeBandRings()` in `useCanvasRenderer.js`; Layer 2 nel render loop.
- 857 test (invariato).

### 14.17 Versione 1.20.8 — CotI Bug Fixes: Armour Critical, PD Multi-Turret, EW In-Flight, Initiative Breakdown, Thrust Persistence ✅ COMPLETATA

- **Armour Critical automatizzato** (CRB p.170): aggiunto `armour_reduce_fixed/d3/xd` mechanic codes in `criticalHits.js`. Nuova action `reduceArmour` in `battleStore.js`. `AttackCriticalStep` gestisce roll extra (D3: `ceil(D6/2)`, XD: sum dice) e applica riduzione all'armatura del target via store.
- **Point Defense multi-torretta** (CRB p.173): `ReactionsPanel` in `AttackModal` ora mostra risultato + roll section in parallelo finché `pdTurrets.length > 0`. `handlePdRoll` resetta `pdTurretSlot` a `null` dopo ogni roll (non al turret corrente). `key` su `DiceInput` forza reset tra roll consecutivi.
- **EW Counter Missile su missili in volo** (CRB p.173): `ewAppliedThisRound` aggiunto ai missili al lancio via `launchMissile`, resettato in `buildNextRoundState` (entrambi gli array). `applyMissileEW` cerca prima `pendingMissileImpacts` poi `missiles`. ActionModal salvo selector: lista unificata `[...missiles, ...pendingMissileImpacts]` con badge `⚡ impact` per i pending.
- **Initiative breakdown visibile** (CRB p.165): `rollAllInitiative` salva `initiativeBreakdown: { roll, pilotSkill, thrust, tacticsEffect }` per nave. `InitiativeModal` post-confirm mostra riga dettaglio con badge verde Tactics se ≠ 0.
- **Thrust delta persistente** (TC p.172): `addShip` aggiunge `lastThrustDelta: {q:0,r:0}`. `applyShipThrust` salva il delta applicato. `ThrustModal` lazy-inizializza da `ship.lastThrustDelta`.
- **`basicBandPool` in autosave**: era incluso in undo/redo e JSON export/import ma mancava in `useAutosave.js`. Aggiunto a `extractBattleSnapshot`, `hasSignificantChange` e restore `setState`.
- 834 test (invariato).

### 14.16 Versione 1.20.7 — Basic Mode Fix: Missiles + Manoeuvre Cost ✅ COMPLETATA

- **Missili basic mode: impatto funzionante** (CRB p.166): `resolveMovement()` è no-op in basic mode. Aggiunto `advanceBasicMissileOneRound()` in `battleStore.js`: ogni round il missile brucia fino a 10 thrust di guida contro la tabella Ship Movement (Short 2, Medium 5, Long 10, Very Long 25, Distant 50) con carry-over eccesso tra bande. Impatto al raggiungimento di Adjacent → `pendingMissileImpacts`. `launchMissile` aggiunge `basicRangeBand` e `basicThrustAccumulated` in basic mode. `buildNextRoundState` chiama `advanceBasicMissileOneRound` su tutti i missili basic mode.
- **Manoeuvre costo RAW ripristinato + accumulo multi-round** (CRB p.166): v1.20.2 aveva erroneamente sostituito la tabella con flat-1. Ripristinata la tabella corretta. Aggiunto `basicBandPool: Record<pairKey, number>` in stato: accumula thrust firmato attraverso round e navi; banda avanza quando soglia raggiunta; eccesso portato avanti. Incluso in `pushHistory`, undo/redo, `removeShip`, `resetBattle`, export/import. `setRangeBand` (GM SET) azzera il pool. Label bottone: "ALLOCATE THRUST" (contributo parziale) / "APPLY MANOEUVRE" (soglia raggiunta).
- **ETA missili su bento card**: `estimateRoundsToImpact` simula la guida contro la tabella; `ShipBentoCard` mostra `~Xr` sulle righe inbound/launched in basic mode.
- 834 test (invariato — nessun nuovo caso aggiunto).

### 14.15 Versione 1.20.6 — Missile Effect 0 Multiplier Fix ✅ COMPLETATA

- **Effect 0 moltiplica per 1, non per 0** (CRB p.173): `computeMissileImpactDamage` usa `max(1, min(effect, count))` come moltiplicatore. Effect 0 è un colpo andato a segno in Traveller — moltiplicare per 0 non ha senso meccanicamente. Fix proposto dalla community CotI. Nota precedente "Effect×0 = 0 RAW" ritrattata. Test aggiornato di conseguenza.

### 14.14 Versione 1.20.5 — Rules Corrections (CRB p.162, p.171) ✅ COMPLETATA

- **Smart-loss ad Adjacent range** (CRB p.162): missili lanciati a `rangeBand === 'Adjacent'` non ricevono DM+2 Smart, indipendentemente dal TL. `hasSmartGuidance` calcolato al lancio (`launcherTL ≥ 9 && rangeBand !== 'Adjacent'`), salvato sul missile e portato nel `pendingMissileImpact`. `MissileImpactModal` legge dal flag salvato (fallback `true` per retrocompatibilità). Label mostra la ragione: `TL< 9` o `Adjacent/Close range`.
- **Overload Drive corretto** (CRB p.171): era Average (8+) + +Effect Thrust. Corretto a Difficult (10+) Engineer(m-drive) INT, +1 Thrust fisso per il round successivo. Effect ≤ −6 → avviso GM nella result message ("apply M-Drive critical Severity 1"). Verificato assente da TC2024, HG2022, FAQ.
- **`Combattimento-Spaziale.md` corretto**: EW skill `Electronics(sensors)` → `Electronics(comms)` (§8.3.1); formula missili completata con `max(0,…)` e `min(Effetto, missili rimasti)` (§8.5); nota scope T&D con azioni non implementate (§10).
- 834 test (+2: `hasSmartGuidance` stored on missile / defaults to true).

### 14.13 Versione 1.20.4 — EW Counter Missile + TL Smart Gating ✅ COMPLETATA

- **EW — Counter Missile** (CRB p.173 COUNTERMEASURES): nuova crew action `missile_ew`, Difficult (10+) Electronics(comms). Effect (min 1) rimuove missili da un salvo in volo; salvo eliminato se count ≤ 0. Cumulativo tra round; un salvo può essere EW'd una sola volta per round (`ewAppliedThisRound: false` su ogni impatto, reset in `buildNextRoundState`). `ActionModal` aggiunge salvo selector con launcher→target e count; salvi già EW'd grayed-out.
- **Smart DM gating su launcher TL ≥ 9** (CRB p.79): `computeMissileAttackDM(count, hasSmart, evasivePilot)` — il +2 è condizionale. Profilo nave aggiunge campo `tl: 12` (default). `MissileImpactModal` calcola `hasSmart = launcher.profile.tl >= 9`; sub-TL9 mostra `+0 (TL< 9)`. Retrocompatibilità: `tl ?? 12`. `ShipProfileForm` espone TECH LVL (7–16).
- **Effect×0 confermato RAW** (CRB p.173 + CRB Update 2022 FAQ Aug 2024): nessuna errata. Damage = 0 con Effect 0 è intenzionale.
- 832 test (+3 hasSmart cases).

### 14.7 Effetti Sonori — Sintesi Procedurale

Tutti i suoni sono generati via Web Audio API (nessun file audio). `audioSynth.js` espone `playEffectSound(ctx, effect)` che dispatcha per tipo:

| Tipo effetto | Sintesi |
| ------------ | ------- |
| `laser_ray` | Oscillatore sawtooth discendente 900→180 Hz, 400 ms |
| `impact_burst` | Buffer rumore bianco + lowpass sweep 3000→150 Hz, 350 ms |
| `critical_flash` | Thud sine 80→25 Hz + noise crack bandpass 1200 Hz |
| `missile_launch` | Oscillatore sawtooth ascendente 80→500 Hz, 550 ms |
| `thrust_plume` | Buffer rumore bandpass 350 Hz, attacco lineare, 300 ms |

`useAudioEngine` (hook) si monta in `BattleMap`, crea un `AudioContext` singleton al primo suono, si iscrive a `effectQueue.subscribeEffects`. Rispetta `uiStore.audioEnabled`; il toggle 🔊/🔇 è nel HUD.
