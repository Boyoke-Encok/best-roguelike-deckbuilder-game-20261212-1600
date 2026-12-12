// LANTERNFALL — Deck of the Drowned Bell.
// A complete roguelike deckbuilder in vanilla ES modules: branching map of
// rooms, turn-based card combat with intents/block/statuses, relics, potions,
// shops, rests, events, elites and a boss. All art is inline SVG (art.js),
// all sound is synthesized WebAudio (audio.js), all content is in data.js.

import { CARDS, ENEMIES, RELICS, POTIONS, EVENTS, cardById, REWARD_POOL } from './data.js';
import { icon, cardArt, creatureSVG, sceneSVG, backdropSVG } from './art.js';
import { sfx, setMuted, isMuted, startAmbient } from './audio.js';

const stage = document.getElementById('stage');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SAVE_KEY = 'lanternfall-save-v1';
const MAP_ROWS = 12; // floors 0..11, then the boss row

// ---------------------------------------------------------------- rng (seeded, saveable)
let rngState = 1;
function seedRng(seed) { rngState = (seed >>> 0) || 1; }
function rand() { // mulberry32
  rngState = (rngState + 0x6D2B79F5) >>> 0;
  let t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ri = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, SHOT ? 0 : ms));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- run state
let uidCounter = 1;
const mkCard = (id, up = false) => ({ id, up, uid: uidCounter++ });
let S = null;

function newRun(seed) {
  seedRng(seed);
  uidCounter = 1;
  const deck = [
    ...Array.from({ length: 5 }, () => mkCard('strike')),
    ...Array.from({ length: 4 }, () => mkCard('guard')),
    mkCard('flare'), mkCard('chart'),
  ];
  S = {
    screen: 'map', seed, hp: 80, maxhp: 80, gold: 99, deck,
    relics: [], potions: [null, null, null],
    map: genMap(), pos: null, floor: 0,
    combat: null, reward: null, shop: null, event: null, treasure: null,
    selected: -1, armedPotion: -1, modal: null, modalPick: null,
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, elites: 0, turns: 0 },
    message: '',
  };
  return S;
}

const NODE_TYPES = {
  battle: { label: 'Battle', glyph: 'sword' },
  elite: { label: 'Elite', glyph: 'bolt' },
  rest: { label: 'Rest', glyph: 'flame' },
  shop: { label: 'Shop', glyph: 'coin' },
  event: { label: 'Event', glyph: 'eye' },
  treasure: { label: 'Treasure', glyph: 'key' },
  boss: { label: 'The Mother of Tides', glyph: 'bell' },
};

function genMap() {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const count = r === 0 ? 3 : ri(3, 4);
    const row = [];
    for (let c = 0; c < count; c++) {
      let type = 'battle';
      if (r === 5) type = c === 1 ? 'treasure' : pick(['battle', 'event', 'shop']);
      else if (r === MAP_ROWS - 1) type = 'rest';
      else if (r > 0) {
        const roll = rand();
        if (roll < 0.44) type = 'battle';
        else if (roll < 0.57 && r >= 2) type = 'elite';
        else if (roll < 0.70) type = 'event';
        else if (roll < 0.83) type = 'shop';
        else if (roll < 0.93) type = 'rest';
        else type = 'battle';
      }
      row.push({ row: r, col: c, type, next: [], visited: false,
        x: 185 + (590 * (count === 1 ? 0.5 : c / (count - 1))) + ri(-24, 24),
        y: 606 - r * 40 });
    }
    rows.push(row);
  }
  rows.push([{ row: MAP_ROWS, col: 0, type: 'boss', next: [], visited: false, x: 480, y: 606 - MAP_ROWS * 40 }]);
  // Edges: each node links to the 1-2 nearest nodes above; then guarantee every
  // node above has at least one incoming edge so no room is orphaned.
  for (let r = 0; r < rows.length - 1; r++) {
    const cur = rows[r]; const nxt = rows[r + 1];
    for (const node of cur) {
      const sorted = [...nxt].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = [sorted[0].col];
      if (sorted[1] && rand() < 0.55) node.next.push(sorted[1].col);
      node.next.sort((a, b) => a - b);
    }
    for (const up of nxt) {
      if (!cur.some((n) => n.next.includes(up.col))) {
        const nearest = [...cur].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next = [...new Set([...nearest.next, up.col])].sort((a, b) => a - b);
      }
    }
  }
  return rows;
}

function reachableNodes() {
  if (!S.pos) return S.map[0];
  const cur = S.map[S.pos.row][S.pos.col];
  return cur.next.map((c) => S.map[S.pos.row + 1][c]);
}
const hasRelic = (id) => S.relics.includes(id);
const relicDef = (id) => RELICS.find((r) => r.id === id);
function randomRelic() {
  const pool = RELICS.filter((r) => !S.relics.includes(r.id));
  return pool.length ? pick(pool) : null;
}
function gainRelic(id) { if (id && !S.relics.includes(id)) S.relics.push(id); }
function gainGold(n) { S.gold += n; if (n > 0) S.stats.goldEarned += n; }
function heal(n) { S.hp = Math.min(S.maxhp, S.hp + n); }
function rewardCardChoices(count, rareOnly = false) {
  const out = [];
  const used = new Set();
  while (out.length < count) {
    let pool;
    if (rareOnly) pool = REWARD_POOL.filter((c) => c.rarity === 'rare');
    else {
      const roll = rand();
      const rarity = roll < 0.58 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
      pool = REWARD_POOL.filter((c) => c.rarity === rarity);
    }
    const c = pick(pool);
    if (used.has(c.id)) continue;
    used.add(c.id); out.push(mkCard(c.id));
  }
  return out;
}

// ---------------------------------------------------------------- combat setup
function pickEnemies(kind) {
  const floor = S.floor;
  if (kind === 'boss') return [ENEMIES.find((e) => e.boss)];
  if (kind === 'elite') return [pick(ENEMIES.filter((e) => e.elite))];
  const normals = ENEMIES.filter((e) => !e.elite && !e.boss);
  const count = floor <= 2 ? ri(1, 2) : floor <= 6 ? 2 : ri(2, 3);
  const group = [];
  for (let i = 0; i < count; i++) group.push(pick(normals));
  return group;
}

function startCombat(kind) {
  const scale = 1 + S.floor * 0.032;
  const enemies = pickEnemies(kind).map((def) => {
    const hp = Math.round(ri(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
    return { def, hp, maxhp: hp, block: 0, moveIdx: ri(0, def.moves.length - 1),
      status: { poison: 0, weak: 0, vuln: 0, str: 0 }, intent: null, dead: false };
  });
  const C = {
    kind, enemies, turn: 0, energy: 0, maxEnergy: 3, heroBlock: 0,
    heroStatus: { poison: 0, weak: 0, vuln: 0, str: 0, thorns: 0, plating: 0, drawPlus: 0, energyPlus: 0 },
    drawPile: shuffle([...S.deck]), hand: [], discard: [], exhaust: [],
    busy: false, over: false, firstAttackUsed: false, hint: '',
  };
  S.combat = C;
  S.screen = 'combat';
  S.selected = -1; S.armedPotion = -1;
  if (hasRelic('brasskey')) C.heroBlock += 6;
  if (hasRelic('anchor')) C.heroBlock += 10;
  if (hasRelic('whetstone')) C.heroStatus.str += 1;
  if (hasRelic('seaglass')) enemies.forEach((e) => { e.status.vuln += 1; });
  if (hasRelic('prism')) enemies.forEach((e) => { e.hp -= 6; });
  enemies.forEach(rollIntent);
  beginPlayerTurn(true);
}

function rollIntent(enemy) {
  enemy.intent = enemy.def.moves[enemy.moveIdx % enemy.def.moves.length];
  enemy.moveIdx++;
}

function drawCards(n) {
  const C = S.combat;
  for (let i = 0; i < n; i++) {
    if (C.hand.length >= 10) break;
    if (!C.drawPile.length) {
      if (!C.discard.length) break;
      C.drawPile = shuffle(C.discard); C.discard = [];
    }
    C.hand.push(C.drawPile.pop());
  }
  if (n > 0) sfx.draw();
}

function beginPlayerTurn(first = false) {
  const C = S.combat;
  C.turn++;
  S.stats.turns++;
  // poison ticks on the keeper, then block from last turn fades
  if (C.heroStatus.poison > 0) {
    S.hp -= C.heroStatus.poison;
    floater('hero', `☠ ${C.heroStatus.poison}`, '#9fe870', 26);
    C.heroStatus.poison--;
    if (S.hp <= 0) return gameOver();
  }
  C.heroBlock = C.heroStatus.plating;
  C.energy = C.maxEnergy + C.heroStatus.energyPlus;
  if (first && hasRelic('ember')) C.energy += 1;
  if (hasRelic('sails') && C.turn % 3 === 0) C.energy += 1;
  let draw = 5 + C.heroStatus.drawPlus;
  if (first && hasRelic('compass')) draw += 1;
  if (first && hasRelic('anchor')) draw -= 1;
  drawCards(Math.max(1, draw));
  C.hint = first && S.floor === 0
    ? 'Click a card to play it. Watch the intent above each enemy — Block before big hits. Press E to end your turn.'
    : '';
  banner(C.turn === 1 ? (C.kind === 'boss' ? 'THE MOTHER OF TIDES' : C.kind === 'elite' ? 'ELITE!' : 'BATTLE!') : 'YOUR TURN');
  sfx.turn();
  render();
}

// ---------------------------------------------------------------- damage
function calcDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus.str || 0);
  if (attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

async function damageEnemy(enemy, raw, { ignoreBlock = false } = {}) {
  if (enemy.dead) return;
  let dmg = raw;
  if (!ignoreBlock && enemy.block > 0) {
    const blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked; dmg -= blocked;
    if (blocked > 0) floater(enemyRef(enemy), `🛡 ${blocked}`, '#9fd4e8', 22);
  }
  enemy.hp -= dmg;
  markHit(enemyRef(enemy));
  floater(enemyRef(enemy), dmg > 0 ? `-${dmg}` : '0', dmg >= 15 ? '#ffb84d' : '#ff8a94', dmg >= 15 ? 40 : 31);
  sfx[dmg >= 15 ? 'heavyHit' : 'hit']();
  render();
  await sleep(240);
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    S.stats.kills++;
    sfx.death();
    render();
    await sleep(420);
  }
}

async function damageHero(raw) {
  const C = S.combat;
  let dmg = raw;
  if (C.heroBlock > 0) {
    const blocked = Math.min(C.heroBlock, dmg);
    C.heroBlock -= blocked; dmg -= blocked;
    if (blocked > 0) { floater('hero', `🛡 ${blocked}`, '#9fd4e8', 23); sfx.block(); }
  }
  if (dmg > 0) {
    S.hp -= dmg;
    markHit('hero');
    floater('hero', `-${dmg}`, '#ff6b78', 34);
    sfx.hurt();
    const v = document.getElementById('vignette');
    if (v) { v.classList.remove('flash'); void v.offsetWidth; v.classList.add('flash'); }
  }
  render();
  await sleep(280);
  if (S.hp <= 0) gameOver();
}

const enemyRef = (enemy) => `enemy-${S.combat.enemies.indexOf(enemy)}`;
const livingEnemies = () => S.combat.enemies.filter((e) => !e.dead);

// ---------------------------------------------------------------- playing cards
async function playCard(handIdx, targetIdx = -1) {
  const C = S.combat;
  if (!C || C.busy || C.over) return;
  const inst = C.hand[handIdx];
  if (!inst) return;
  const def = cardById(inst.id);
  const fx = inst.up ? def.fxUp : def.fx;
  if (def.cost > C.energy) { toast('Not enough Energy!'); return; }
  const living = livingEnemies();
  let target = null;
  if (def.target === 'enemy') {
    target = targetIdx >= 0 ? C.enemies[targetIdx] : (living.length === 1 ? living[0] : null);
    if (!target || target.dead) { S.selected = handIdx; render(); return; }
  }
  C.busy = true;
  S.selected = -1;
  C.energy -= def.cost;
  C.hand.splice(handIdx, 1);
  S.stats.cardsPlayed++;
  sfx.card();
  if (def.type === 'power') { /* powers leave play */ }
  else if (fx.exhaust) C.exhaust.push(inst);
  else C.discard.push(inst);
  render();
  await sleep(160);

  const targets = fx.all ? livingEnemies() : (target ? [target] : []);
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const t of [...targets]) {
        let base = fx.dmg;
        if (def.type === 'attack' && !C.firstAttackUsed && hasRelic('bellclapper')) base += 8;
        await damageEnemy(t, calcDamage(base, C.heroStatus, t.status));
      }
      if (def.type === 'attack') C.firstAttackUsed = true;
      if (!livingEnemies().length) break;
    }
  }
  for (const t of targets) {
    if (t.dead) continue;
    if (fx.poison) {
      const amt = fx.poison + (hasRelic('vial') ? 1 : 0);
      t.status.poison += amt; floater(enemyRef(t), `☠ +${amt}`, '#9fe870', 24); sfx.poison();
    }
    if (fx.weak) { t.status.weak += fx.weak; floater(enemyRef(t), `Weak +${fx.weak}`, '#c9b8e8', 21); sfx.debuff(); }
    if (fx.vuln) { t.status.vuln += fx.vuln; floater(enemyRef(t), `Vulnerable +${fx.vuln}`, '#ffb3ba', 21); sfx.debuff(); }
  }
  if (fx.block) { C.heroBlock += fx.block; floater('hero', `🛡 +${fx.block}`, '#9fd4e8', 25); sfx.block(); }
  if (fx.str) { C.heroStatus.str += fx.str; floater('hero', `Strength +${fx.str}`, '#ffd968', 23); sfx.buff(); }
  if (fx.thorns) { C.heroStatus.thorns += fx.thorns; floater('hero', `Thorns ${C.heroStatus.thorns}`, '#9fd4e8', 22); sfx.buff(); }
  if (fx.plating) { C.heroStatus.plating += fx.plating; floater('hero', `Plating ${C.heroStatus.plating}`, '#9fd4e8', 22); sfx.buff(); }
  if (fx.drawPlus) { C.heroStatus.drawPlus += fx.drawPlus; floater('hero', 'Draw +1 / turn', '#ffd968', 22); sfx.buff(); }
  if (fx.energyPlus) { C.heroStatus.energyPlus += fx.energyPlus; floater('hero', 'Energy +1 / turn', '#ffd968', 22); sfx.buff(); }
  if (fx.energy) { C.energy += fx.energy; floater('hero', `⚡ +${fx.energy}`, '#ffd968', 25); }
  if (fx.heal) { heal(fx.heal); floater('hero', `+${fx.heal} HP`, '#8fe8a8', 25); sfx.heal(); }
  if (fx.draw) drawCards(fx.draw);
  render();
  await sleep(200);
  C.busy = false;
  if (!livingEnemies().length) return winCombat();
  render();
}

async function endTurn() {
  const C = S.combat;
  if (!C || C.busy || C.over) return;
  C.busy = true;
  S.selected = -1; S.armedPotion = -1;
  C.discard.push(...C.hand);
  C.hand = [];
  if (C.heroStatus.weak > 0) C.heroStatus.weak--;
  if (C.heroStatus.vuln > 0) C.heroStatus.vuln--;
  banner('ENEMY TURN');
  render();
  await sleep(650);
  for (const enemy of C.enemies) {
    if (enemy.dead || S.hp <= 0) continue;
    enemy.block = 0;
    if (enemy.status.poison > 0) {
      await damageEnemy(enemy, enemy.status.poison, { ignoreBlock: true });
      enemy.status.poison = Math.max(0, enemy.status.poison - 1);
      if (enemy.dead) continue;
    }
    const move = enemy.intent;
    if (move.dmg) {
      const hits = move.hits || 1;
      for (let h = 0; h < hits && S.hp > 0; h++) {
        await damageHero(calcDamage(move.dmg, enemy.status, C.heroStatus));
        if (C.heroStatus.thorns > 0 && !enemy.dead) await damageEnemy(enemy, C.heroStatus.thorns);
      }
    }
    if (S.hp <= 0) break;
    if (move.block) { enemy.block += move.block; floater(enemyRef(enemy), `🛡 +${move.block}`, '#9fd4e8', 23); sfx.block(); }
    if (move.str) { enemy.status.str += move.str; floater(enemyRef(enemy), `Strength +${move.str}`, '#ffd968', 22); sfx.buff(); }
    if (move.weak) { C.heroStatus.weak += move.weak; floater('hero', `Weak +${move.weak}`, '#c9b8e8', 22); sfx.debuff(); }
    if (move.vuln) { C.heroStatus.vuln += move.vuln; floater('hero', `Vulnerable +${move.vuln}`, '#ffb3ba', 22); sfx.debuff(); }
    if (move.poison) { C.heroStatus.poison += move.poison; floater('hero', `☠ +${move.poison}`, '#9fe870', 23); sfx.poison(); }
    if (enemy.status.weak > 0) enemy.status.weak--;
    if (enemy.status.vuln > 0) enemy.status.vuln--;
    rollIntent(enemy);
    render();
    await sleep(330);
  }
  C.busy = false;
  if (S.hp <= 0) return gameOver();
  if (!livingEnemies().length) return winCombat();
  beginPlayerTurn();
}

async function usePotion(slot, targetIdx = -1) {
  const potionId = S.potions[slot];
  if (!potionId) return;
  const def = POTIONS.find((p) => p.id === potionId);
  const targeted = potionId === 'firepot' || potionId === 'poisonpot';
  if (targeted && S.screen === 'combat' && targetIdx < 0 && livingEnemies().length > 1) {
    S.armedPotion = slot; render(); return;
  }
  if (S.screen !== 'combat' && potionId !== 'healpot') { toast('That potion is for combat.'); return; }
  const C = S.combat;
  if (C && C.busy) return;
  S.potions[slot] = null;
  S.armedPotion = -1;
  sfx.potion();
  if (potionId === 'healpot') { heal(15); floater('hero', '+15 HP', '#8fe8a8', 27); }
  if (C) {
    if (potionId === 'blockpot') { C.heroBlock += 12; floater('hero', '🛡 +12', '#9fd4e8', 25); }
    if (potionId === 'energypot') { C.energy += 2; floater('hero', '⚡ +2', '#ffd968', 25); }
    if (potionId === 'strpot') { C.heroStatus.str += 2; floater('hero', 'Strength +2', '#ffd968', 23); }
    if (targeted) {
      const target = targetIdx >= 0 ? C.enemies[targetIdx] : livingEnemies()[0];
      if (target) {
        C.busy = true;
        if (potionId === 'firepot') await damageEnemy(target, 15);
        else { target.status.poison += 8; floater(enemyRef(target), '☠ +8', '#9fe870', 25); }
        C.busy = false;
        if (!livingEnemies().length) return winCombat();
      }
    }
  }
  render();
}

// ---------------------------------------------------------------- room outcomes
function winCombat() {
  const C = S.combat;
  if (C.over) return;
  C.over = true;
  const kind = C.kind;
  if (kind === 'boss') return victory();
  if (kind === 'elite') S.stats.elites++;
  if (hasRelic('heartlocket')) heal(4);
  let gold = kind === 'elite' ? ri(38, 55) : ri(14, 26) + S.floor;
  if (hasRelic('coinpurse')) gold = Math.round(gold * 1.25);
  gainGold(gold);
  const potion = rand() < 0.38 ? pick(POTIONS).id : null;
  const choices = hasRelic('ledger') ? 4 : 3;
  S.reward = {
    gold, potion, potionClaimed: false,
    cards: rewardCardChoices(choices),
    relic: kind === 'elite' ? randomRelic() : null,
    relicClaimed: false,
  };
  S.combat = null;
  S.screen = 'reward';
  sfx.coin();
  saveGame();
  render();
}

function gameOver() {
  if (S.screen === 'defeat') return;
  S.hp = Math.max(0, S.hp);
  S.screen = 'defeat';
  S.combat = null;
  localStorage.removeItem(SAVE_KEY);
  sfx.defeat();
  render();
}
function victory() {
  S.screen = 'victory';
  S.combat = null;
  localStorage.removeItem(SAVE_KEY);
  sfx.bell(); setTimeout(() => sfx.victory(), 500);
  render();
}

function enterNode(node) {
  if (!reachableNodes().includes(node)) return;
  S.pos = { row: node.row, col: node.col };
  S.floor = node.row + 1;
  node.visited = true;
  sfx.click();
  startAmbient();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'rest') { S.screen = 'rest'; render(); }
  else if (node.type === 'shop') { genShop(); S.screen = 'shop'; render(); }
  else if (node.type === 'event') { S.event = pick(EVENTS); S.screen = 'event'; render(); }
  else if (node.type === 'treasure') {
    S.treasure = { relic: randomRelic(), gold: ri(30, 55) };
    S.screen = 'treasure'; render();
  }
  saveGame();
}

function genShop() {
  const price = (rarity) => rarity === 'rare' ? ri(140, 175) : rarity === 'uncommon' ? ri(68, 92) : ri(42, 60);
  S.shop = {
    cards: rewardCardChoices(4).map((inst) => ({ inst, price: price(cardById(inst.id).rarity), sold: false })),
    relics: [randomRelic(), randomRelic()].filter(Boolean)
      .filter((r, i, a) => a.findIndex((x) => x.id === r.id) === i)
      .map((r) => ({ relic: r, price: ri(130, 170), sold: false })),
    potion: { id: pick(POTIONS).id, price: ri(38, 55), sold: false },
    removePrice: 75, removeUsed: false,
  };
}

function applyEventFx(fx) {
  const notes = [];
  if (fx.gold) { gainGold(fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`); }
  if (fx.heal) { heal(fx.heal); notes.push(`healed ${fx.heal} HP`); }
  if (fx.hurt) { S.hp -= fx.hurt; notes.push(`lost ${fx.hurt} HP`); }
  if (fx.maxhp) { S.maxhp += fx.maxhp; heal(fx.maxhp); notes.push(`+${fx.maxhp} Max HP`); }
  if (fx.relic) { const r = randomRelic(); if (r) { gainRelic(r.id); notes.push(`gained ${r.name}`); } }
  if (fx.card) { const c = rewardCardChoices(1)[0]; S.deck.push(c); notes.push(`added ${cardById(c.id).name}`); }
  if (fx.rareCard) { const c = rewardCardChoices(1, true)[0]; S.deck.push(c); notes.push(`added ${cardById(c.id).name}`); }
  if (fx.potions) {
    for (let i = 0; i < fx.potions; i++) {
      const slot = S.potions.indexOf(null);
      if (slot >= 0) S.potions[slot] = pick(POTIONS).id;
    }
    notes.push('gained potions');
  }
  if (fx.upgradeRandom) {
    const pool = shuffle(S.deck.filter((c) => !c.up));
    pool.slice(0, fx.upgradeRandom).forEach((c) => { c.up = true; notes.push(`upgraded ${cardById(c.id).name}`); });
  }
  if (fx.removeRandom && S.deck.length > 5) {
    const idx = ri(0, S.deck.length - 1);
    notes.push(`lost ${cardById(S.deck[idx].id).name}`);
    S.deck.splice(idx, 1);
  }
  return notes;
}

// ---------------------------------------------------------------- save / load
function saveGame() {
  if (!S || SHOT || S.screen === 'combat') return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      seed: S.seed, rngState, uidCounter, hp: S.hp, maxhp: S.maxhp, gold: S.gold,
      deck: S.deck, relics: S.relics, potions: S.potions, map: S.map, pos: S.pos,
      floor: S.floor, stats: S.stats,
    }));
  } catch { /* storage unavailable: the run simply is not saved */ }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    rngState = d.rngState; uidCounter = d.uidCounter;
    S = { ...d, screen: 'map', combat: null, reward: null, shop: null, event: null,
      treasure: null, selected: -1, armedPotion: -1, modal: null, modalPick: null, message: '' };
    return true;
  } catch { return false; }
}
const hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; } };

// ---------------------------------------------------------------- rendering helpers
function cardHTML(inst, { cls = '', action = '', idx = -1, keyHint = '' } = {}) {
  const def = cardById(inst.id);
  const desc = (inst.up ? def.descUp : def.desc).replace(/(\d+)/g, '<b>$1</b>');
  return `<button class="card rarity-${def.rarity} type-${def.type} ${cls}" ${action ? `data-action="${action}" data-idx="${idx}"` : ''}
    aria-label="${esc(def.name)}${inst.up ? ' upgraded' : ''}, cost ${def.cost}: ${esc(inst.up ? def.descUp : def.desc)}">
    <span class="card-cost">${def.cost}</span>
    <span class="card-name">${esc(def.name)}${inst.up ? '<span class="plus">+</span>' : ''}</span>
    <span class="card-art">${cardArt(def)}</span>
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${desc}</span>
    ${keyHint ? `<span class="card-key">${keyHint}</span>` : ''}
  </button>`;
}

function statusChips(status) {
  const chips = [];
  if (status.poison > 0) chips.push(`<span class="status-chip poison">☠ Poison ${status.poison}</span>`);
  if (status.weak > 0) chips.push(`<span class="status-chip weak">Weak ${status.weak}</span>`);
  if (status.vuln > 0) chips.push(`<span class="status-chip vuln">Vulnerable ${status.vuln}</span>`);
  if (status.str) chips.push(`<span class="status-chip str">Strength ${status.str > 0 ? '+' : ''}${status.str}</span>`);
  if (status.thorns) chips.push(`<span class="status-chip thorns">Thorns ${status.thorns}</span>`);
  if (status.plating) chips.push(`<span class="status-chip plating">Plating ${status.plating}</span>`);
  if (status.drawPlus) chips.push(`<span class="status-chip str">Draw +${status.drawPlus}</span>`);
  if (status.energyPlus) chips.push(`<span class="status-chip str">Energy +${status.energyPlus}</span>`);
  return chips.join('');
}

function intentHTML(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const C = S.combat;
  let main = ''; let sub = m.label;
  if (m.dmg) {
    const per = calcDamage(m.dmg, enemy.status, C.heroStatus);
    main = `⚔ ${per}${m.hits > 1 ? ` ×${m.hits}` : ''}`;
  } else if (m.kind === 'defend') main = `🛡 ${m.block}`;
  else if (m.kind === 'buff') main = `⬆ Strength +${m.str}`;
  else {
    const bits = [];
    if (m.weak) bits.push(`Weak ${m.weak}`);
    if (m.vuln) bits.push(`Vuln ${m.vuln}`);
    if (m.poison) bits.push(`☠ ${m.poison}`);
    main = `✦ ${bits.join(' · ')}`;
  }
  if (m.dmg && (m.weak || m.vuln)) sub += ` + ${m.weak ? 'Weak' : 'Vuln'}`;
  if (m.dmg && m.block) sub += ` + 🛡${m.block}`;
  return `<div class="intent ${m.kind}" title="Intent: ${esc(m.label)}"><span>${main}</span><small>${esc(sub)}</small></div>`;
}

function hudHTML() {
  if (!S || S.screen === 'title') return '';
  const relics = S.relics.map((id) => {
    const r = relicDef(id);
    return `<span class="relic-chip" data-tip-title="${esc(r.name)}" data-tip="${esc(r.desc)}">${icon(r.icon, 19)}</span>`;
  }).join('');
  const potions = S.potions.map((id, i) => {
    if (!id) return `<span class="potion-slot" title="Empty potion slot">${icon('drop', 16, 'rgba(159,195,216,.4)')}</span>`;
    const p = POTIONS.find((x) => x.id === id);
    return `<button class="potion-slot full ${S.armedPotion === i ? 'armed' : ''}" data-action="potion" data-idx="${i}"
      data-tip-title="${esc(p.name)}" data-tip="${esc(p.desc)} Click to use."
      style="color:hsl(${p.hue},85%,72%)" aria-label="Use ${esc(p.name)}">${icon(p.icon, 20)}</button>`;
  }).join('');
  return `<div id="hud">
    <div class="hud-brand">LANTERNFALL<small>DECK OF THE DROWNED BELL</small></div>
    <div class="hud-stat hud-hp">${icon('heart', 20, '#ff8a94')}
      <span class="hpbar"><div style="width:${Math.max(0, S.hp / S.maxhp * 100)}%"></div></span>
      <span>${S.hp}/${S.maxhp}</span></div>
    <div class="hud-stat">${icon('coin', 20)}<span>${S.gold}</span></div>
    <div class="hud-stat">${icon('chart', 20)}<span>Floor ${S.floor}/${MAP_ROWS + 1}</span></div>
    <div id="relic-row">${relics}</div>
    <div class="hud-spacer"></div>
    ${potions}
    <button class="hud-btn" data-action="deck">Deck (${S.deck.length})</button>
    <button class="hud-btn" data-action="help" aria-label="How to play">? Help</button>
    <button class="hud-btn" data-action="mute" aria-label="Toggle sound">${isMuted() ? '🔇' : '🔊'}</button>
  </div>`;
}

function titleHTML() {
  return `<div class="screen">
    <div class="title-wrap">
      <h1 class="game-title">LANTERNFALL</h1>
      <div class="subtitle">— DECK OF THE DROWNED BELL —</div>
      <p class="flavour" style="margin-top:16px;max-width:640px">The lighthouse drowned a hundred years ago, but its bell still tolls
      under the water — and something vast is answering. Climb the flooded stair, build your deck,
      and ring the bell yourself before the Mother of Tides wakes.</p>
      <div class="title-menu">
        <button class="btn" data-action="new-run">⚓ &nbsp;New Run</button>
        ${hasSave() ? '<button class="btn ghost" data-action="continue">Continue Run</button>' : ''}
        <button class="btn ghost" data-action="help">How to Play</button>
        <div class="seed-row"><label for="seed-input">Seed</label>
          <input id="seed-input" inputmode="numeric" placeholder="random" value="${params.get('seed') || ''}">
          <span>same seed, same tower</span></div>
      </div>
    </div>
    <div class="title-hero">${creatureSVG('hero', 205)}</div>
    <div class="howto panel">
      <h3>THE KEEPER'S ORDERS</h3>
      <p>✦ Pick a <b>glowing room</b> on the map — battles, elites, shops, rests and stranger things.</p>
      <p>✦ Each turn you draw <b>5 cards</b> and gain <b>3 Energy</b>. Click a card, then click its target.</p>
      <p>✦ Enemies show their <b>intent</b> — Block the big hits, exploit <b>Vulnerable</b>, stack <b>Poison</b>.</p>
      <p>✦ Win battles to <b>add cards</b>, claim <b>relics</b> from elites, and toll the bell at the top.</p>
    </div>
  </div>`;
}

function mapHTML() {
  const reach = reachableNodes();
  let edges = '';
  for (const row of S.map) for (const node of row) {
    for (const c of node.next) {
      const up = S.map[node.row + 1][c];
      const taken = node.visited && up.visited;
      const next = S.pos && S.pos.row === node.row && S.pos.col === node.col && reach.includes(up);
      edges += `<line class="map-edge ${taken ? 'taken' : next ? 'next' : ''}" x1="${node.x}" y1="${node.y}" x2="${up.x}" y2="${up.y}"/>`;
    }
  }
  let nodes = '';
  for (const row of S.map) for (const node of row) {
    const isCurrent = S.pos && S.pos.row === node.row && S.pos.col === node.col;
    const isReach = reach.includes(node);
    const cls = [node.type, isCurrent ? 'current' : '', isReach ? 'reachable' : '',
      node.visited && !isCurrent ? 'visited' : '', !isReach && !node.visited ? 'locked' : ''].join(' ');
    nodes += `<div class="map-node-div ${cls}" style="left:${node.x}px;top:${node.y}px"
      ${isReach ? `data-action="node" data-row="${node.row}" data-col="${node.col}" role="button" tabindex="0"` : ''}
      data-tip-title="${NODE_TYPES[node.type].label}" data-tip="${nodeTip(node.type)}"
      aria-label="${NODE_TYPES[node.type].label} room, floor ${node.row + 1}">
      ${icon(NODE_TYPES[node.type].glyph, node.type === 'boss' ? 36 : 23)}
      ${(isReach || node.type === 'boss') ? `<span class="map-node-label">${node.type === 'boss' ? 'Mother of Tides' : NODE_TYPES[node.type].label}</span>` : ''}
    </div>`;
  }
  const legend = Object.entries(NODE_TYPES).map(([type, t]) =>
    `<div class="legend-row"><span class="legend-dot">${icon(t.glyph, 16)}</span>${t.label}${type === 'elite' ? ' — hard fight, relic reward' : type === 'boss' ? ' — the final room' : ''}</div>`).join('');
  return `<div class="screen"><div class="map-wrap">
    <div class="map-main">
      <div class="map-title"><h2>THE FLOODED STAIR</h2>
      <p>${S.pos ? 'Choose your next room, Keeper.' : 'The water is rising. Choose your first room.'}</p></div>
      <svg id="map-svg" viewBox="0 0 960 662" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
    </div>
    <aside class="map-side panel">
      <h3>ROOMS OF THE TOWER</h3>${legend}
      <div class="run-stats">
        Deck <b>${S.deck.length} cards</b> · Relics <b>${S.relics.length}</b><br>
        Battles won <b>${S.stats.kills} foes felled</b> · Elites <b>${S.stats.elites}</b><br>
        Gold earned <b>${S.stats.goldEarned}</b> · Seed <b>${S.seed}</b>
      </div>
      <button class="btn ghost" data-action="deck" style="padding:10px 0">View Deck</button>
      <button class="btn ghost" data-action="abandon" style="padding:10px 0">Abandon Run</button>
    </aside>
  </div></div>`;
}
function nodeTip(type) {
  return { battle: 'Fight the things nesting in the stair. Win gold and a new card.',
    elite: 'A much harder fight. Win a powerful relic.',
    rest: 'Heal, or upgrade a card at the fire.',
    shop: 'Spend gold on cards, relics, potions, or removing a card.',
    event: 'Something strange is happening here. Choose carefully.',
    treasure: 'A strongbox, still dry. Gold and a relic inside.',
    boss: 'The Mother of Tides. Toll the bell or drown trying.' }[type];
}

function combatHTML() {
  const C = S.combat;
  const living = livingEnemies();
  const selecting = S.selected >= 0 || S.armedPotion >= 0;
  const positions = C.enemies.length === 1 ? [750] : C.enemies.length === 2 ? [600, 880] : [520, 745, 970];
  const enemies = C.enemies.map((enemy, i) => {
    if (enemy.dead) return '';
    const cls = enemy.def.boss ? 'boss' : enemy.def.elite ? 'elite' : '';
    const left = enemy.def.boss ? 720 : positions[i];
    return `<div class="fighter enemy ${cls} ${selecting ? 'targetable' : ''}" data-fighter="enemy-${i}"
      style="left:${left}px" ${selecting ? `data-action="target" data-idx="${i}" role="button"` : ''}>
      ${intentHTML(enemy)}
      ${creatureSVG(enemy.def.art, enemy.def.hue)}
      <div class="fighter-name">${esc(enemy.def.name)}</div>
      <div class="fighter-hp">
        ${enemy.block > 0 ? `<span class="block-badge">🛡 ${enemy.block}</span>` : ''}
        <span class="hpbar enemy"><div style="width:${Math.max(0, enemy.hp / enemy.maxhp * 100)}%"></div></span>
        <span class="hp-num">${Math.max(0, enemy.hp)}/${enemy.maxhp}</span>
      </div>
      <div class="status-row">${statusChips(enemy.status)}</div>
    </div>`;
  }).join('');
  const hand = C.hand.map((inst, i) => {
    const def = cardById(inst.id);
    const mid = (C.hand.length - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    return `<div style="transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}">
      ${cardHTML(inst, { action: 'card', idx: i, keyHint: String(i + 1),
        cls: `${S.selected === i ? 'selected' : ''} ${def.cost > C.energy ? 'unplayable' : ''}` })}</div>`;
  }).join('');
  const hint = selecting
    ? (S.armedPotion >= 0 ? 'Choose a target for the potion — or press Esc to cancel.'
      : `Choose a target for ${cardById(C.hand[S.selected].id).name} — or press Esc to cancel.`)
    : C.hint;
  return `<div class="screen">
    <div class="combat-floor"></div>
    ${hint ? `<div id="combat-hint">${esc(hint)}</div>` : ''}
    <div id="turn-banner"></div>
    <div class="fighter hero" data-fighter="hero">
      ${creatureSVG('hero', 205)}
      <div class="fighter-name">THE KEEPER</div>
      <div class="fighter-hp">
        ${C.heroBlock > 0 ? `<span class="block-badge">🛡 ${C.heroBlock}</span>` : ''}
        <span class="hpbar"><div style="width:${Math.max(0, S.hp / S.maxhp * 100)}%"></div></span>
        <span class="hp-num">${S.hp}/${S.maxhp}</span>
      </div>
      <div class="status-row">${statusChips(C.heroStatus)}</div>
    </div>
    ${enemies}
    <div id="energy-orb"><div><div class="energy-num">${C.energy}/${C.maxEnergy + C.heroStatus.energyPlus}</div>
      <div class="energy-label">ENERGY</div></div></div>
    <button class="pile draw" data-action="pile" data-idx="draw" aria-label="Draw pile, ${C.drawPile.length} cards">
      ${icon('chart', 22)}<span class="pile-count">${C.drawPile.length}</span><span>Draw</span></button>
    <button class="pile discard" data-action="pile" data-idx="discard" aria-label="Discard pile, ${C.discard.length} cards">
      ${icon('wave', 22)}<span class="pile-count">${C.discard.length}</span><span>Discard</span></button>
    <button class="pile exhaust" data-action="pile" data-idx="exhaust" aria-label="Exhausted cards, ${C.exhaust.length}">
      ${icon('flame', 18)}<span class="pile-count" style="font-size:19px">${C.exhaust.length}</span><span>Exhaust</span></button>
    <button id="end-turn" class="btn" data-action="end-turn" ${C.busy ? 'disabled' : ''}>End Turn ⏵</button>
    <div id="hand">${hand}</div>
    <div style="position:absolute;left:18px;top:14px;z-index:5;color:#9fc3d8;font-size:14px;letter-spacing:1.6px">
      ${C.kind === 'boss' ? 'FINAL ROOM' : C.kind === 'elite' ? 'ELITE ROOM' : 'BATTLE'} · TURN ${C.turn} · ${living.length} FOE${living.length === 1 ? '' : 'S'} LEFT</div>
  </div>`;
}

function rewardHTML() {
  const R = S.reward;
  const loot = [`<span class="loot-chip">${icon('coin', 20)} +${R.gold} gold</span>`];
  if (R.potion && !R.potionClaimed) {
    const p = POTIONS.find((x) => x.id === R.potion);
    loot.push(`<button class="loot-chip" data-action="claim-potion" data-tip-title="${esc(p.name)}" data-tip="${esc(p.desc)}">
      <span style="color:hsl(${p.hue},85%,72%)">${icon(p.icon, 20)}</span> ${esc(p.name)} — take it</button>`);
  }
  const relicPanel = R.relic ? `<div class="relic-offer panel">
      <span class="relic-chip">${icon(R.relic.icon, 34)}</span>
      <h3>${esc(R.relic.name)}</h3><p>${esc(R.relic.desc)}</p>
      ${R.relicClaimed ? '<span class="loot-chip">Claimed ✓</span>'
        : '<button class="btn" data-action="claim-relic" style="padding:9px 22px;font-size:16px">Claim Relic</button>'}
    </div>` : '';
  return `<div class="screen"><div class="center-wrap">
    <h2>VICTORY!</h2>
    <div class="reward-loot">${loot.join('')}</div>
    <p class="flavour">Choose a card to add to your deck — or skip and keep it lean.</p>
    <div class="reward-row">${relicPanel}
      ${R.cards.map((inst, i) => cardHTML(inst, { cls: 'choice', action: 'reward-card', idx: i })).join('')}
    </div>
    <button class="btn ghost" data-action="skip-reward">Skip Card — Back to the Stair</button>
  </div></div>`;
}

function shopHTML() {
  const shop = S.shop;
  const cards = shop.cards.map((item, i) => `<div class="shop-item">
    ${item.sold ? '<div class="card choice static" style="display:grid;place-items:center;color:#9fc3d8;font-size:20px;letter-spacing:3px">SOLD</div>'
      : cardHTML(item.inst, { cls: 'choice', action: 'buy-card', idx: i })}
    <span class="price-tag ${S.gold < item.price && !item.sold ? 'cant' : ''}">${icon('coin', 16)} ${item.sold ? '—' : item.price}</span>
  </div>`).join('');
  const relics = shop.relics.map((item, i) => `<div class="relic-offer panel" style="width:196px">
    <span class="relic-chip">${icon(item.relic.icon, 32)}</span><h3>${esc(item.relic.name)}</h3>
    <p>${esc(item.relic.desc)}</p>
    ${item.sold ? '<span class="loot-chip">Sold ✓</span>'
      : `<button class="btn" data-action="buy-relic" data-idx="${i}" ${S.gold < item.price ? 'disabled' : ''}
          style="padding:8px 18px;font-size:15px">Buy · ${item.price} gold</button>`}
  </div>`).join('');
  const potionDef = POTIONS.find((p) => p.id === shop.potion.id);
  return `<div class="screen"><div class="center-wrap" style="gap:13px">
    <h2>THE SALVAGER'S STALL</h2>
    <p class="flavour">"Everything washed up honest, Keeper. Mostly." &nbsp;·&nbsp; You have <b style="color:#ffd968">${S.gold} gold</b></p>
    <div class="shop-grid">${cards}</div>
    <div class="shop-services">${relics}
      <div class="service-card panel"><span style="color:hsl(${potionDef.hue},85%,72%)">${icon(potionDef.icon, 40)}</span>
        <h3>${esc(potionDef.name)}</h3><p>${esc(potionDef.desc)}</p>
        ${shop.potion.sold ? '<span class="loot-chip">Sold ✓</span>'
          : `<button class="btn" data-action="buy-potion" ${S.gold < shop.potion.price ? 'disabled' : ''}
              style="padding:8px 18px;font-size:15px">Buy · ${shop.potion.price} gold</button>`}</div>
      <div class="service-card panel">${icon('flame', 40, '#ff9a3d')}
        <h3>Card Removal</h3><p>The salvager burns one card from your deck. A lean deck draws its best cards more often.</p>
        ${shop.removeUsed ? '<span class="loot-chip">Done ✓</span>'
          : `<button class="btn" data-action="buy-remove" ${S.gold < shop.removePrice ? 'disabled' : ''}
              style="padding:8px 18px;font-size:15px">Remove · ${shop.removePrice} gold</button>`}</div>
    </div>
    <button class="btn" data-action="leave-room">Leave the Stall ⏵</button>
  </div></div>`;
}

function restHTML() {
  const pct = hasRelic('teapot') ? 0.5 : 0.3;
  const amount = Math.round(S.maxhp * pct);
  return `<div class="screen"><div class="center-wrap">
    ${sceneSVG('rest')}
    <h2>A DRY LANDING</h2>
    <p class="flavour">Someone built a fire here long ago, and the coals remember how.<br>
    Above you, faintly, the bell. Below you, the water, patient as ever.</p>
    <div class="rest-options">
      <div class="rest-card panel">${icon('heart', 44, '#ff8a94')}<h3>REST</h3>
        <p>Sleep beside the coals and heal <b style="color:#ffd968">${amount} HP</b> (${Math.round(pct * 100)}% of max).
        You are at ${S.hp}/${S.maxhp} HP.</p>
        <button class="btn" data-action="rest-heal">Rest &amp; Heal</button></div>
      <div class="rest-card panel">${icon('bolt', 44, '#ffd968')}<h3>SMITH</h3>
        <p>Work by lantern-light and <b style="color:#ffd968">Upgrade</b> one card in your deck, permanently.
        Upgraded cards hit harder, block more, and cost the same.</p>
        <button class="btn" data-action="rest-upgrade">Upgrade a Card</button></div>
    </div>
  </div></div>`;
}

function eventHTML() {
  const ev = S.event;
  const choices = ev.choices.map((choice, i) => {
    const cantAfford = choice.fx.gold && choice.fx.gold < 0 && S.gold < -choice.fx.gold;
    return `<button class="choice-btn" data-action="event-choice" data-idx="${i}" ${cantAfford ? 'disabled' : ''}>
      ${esc(choice.label)}${cantAfford ? ' (not enough gold)' : ''}<small>${esc(choice.sub)}</small></button>`;
  }).join('');
  return `<div class="screen"><div class="center-wrap">
    <div class="event-panel panel">
      ${sceneSVG(ev.art)}
      <h2>${esc(ev.title)}</h2>
      <p class="event-text">${esc(ev.text)}</p>
      <div class="choice-list">${choices}</div>
    </div>
  </div></div>`;
}

function treasureHTML() {
  const T = S.treasure;
  return `<div class="screen"><div class="center-wrap">
    ${sceneSVG('treasure')}
    <h2>A DRY STRONGBOX</h2>
    <p class="flavour">Inside, wrapped in oilcloth against exactly this flood:</p>
    <div class="reward-loot"><span class="loot-chip">${icon('coin', 20)} +${T.gold} gold</span></div>
    ${T.relic ? `<div class="relic-offer panel"><span class="relic-chip">${icon(T.relic.icon, 34)}</span>
      <h3>${esc(T.relic.name)}</h3><p>${esc(T.relic.desc)}</p></div>` : ''}
    <button class="btn" data-action="claim-treasure">Take It All ⏵</button>
  </div></div>`;
}

function endHTML(won) {
  const score = S.floor * 100 + S.stats.kills * 25 + S.stats.elites * 150 + S.deck.length * 5 + (won ? 1000 + S.hp * 10 : 0);
  return `<div class="screen"><div class="center-wrap">
    <div style="width:${won ? 300 : 220}px">${creatureSVG(won ? 'hero' : 'leviathan', won ? 205 : 190)}</div>
    <h2 style="font-size:52px">${won ? '🔔 THE BELL TOLLS!' : 'THE WATER TAKES YOU'}</h2>
    <p class="flavour" style="max-width:680px">${won
      ? 'The Drowned Bell speaks at last, and the Mother of Tides turns in her sleep — away. Dawn finds the lighthouse standing, its lamp lit, its keeper very tired and entirely alive.'
      : `The lantern gutters on floor ${S.floor} of the flooded stair. Somewhere below, the bell tolls once, for the next keeper.`}</p>
    <div class="end-stats">
      <div class="end-stat panel"><div class="num">${S.floor}/${MAP_ROWS + 1}</div><div class="lbl">Floors Climbed</div></div>
      <div class="end-stat panel"><div class="num">${S.stats.kills}</div><div class="lbl">Foes Felled</div></div>
      <div class="end-stat panel"><div class="num">${S.deck.length}</div><div class="lbl">Cards in Deck</div></div>
      <div class="end-stat panel"><div class="num">${S.relics.length}</div><div class="lbl">Relics</div></div>
      <div class="end-stat panel"><div class="num">${score}</div><div class="lbl">Score</div></div>
    </div>
    <div style="display:flex;gap:16px">
      <button class="btn" data-action="new-run">⚓ New Run</button>
      <button class="btn ghost" data-action="to-title">Title Screen</button>
    </div>
  </div></div>`;
}

function modalHTML() {
  if (!S || !S.modal) return '';
  let inner = '';
  if (S.modal === 'help') {
    inner = `<h2>HOW TO PLAY</h2><div class="help-cols">
      <div><h3>THE CLIMB</h3>
        <p>Pick a glowing room on the map. <b>Battles</b> earn gold and a card choice, <b>elites</b> drop relics,
        <b>shops</b> sell power, <b>rests</b> heal or upgrade, <b>events</b> gamble. The last room holds the
        <b>Mother of Tides</b>. Die, and the run ends — start again with a new tower.</p>
        <h3 style="margin-top:14px">KEYBOARD</h3>
        <p><b>1–9</b> play a card · <b>E</b> end turn · <b>D</b> view deck · <b>Esc</b> cancel / close · <b>M</b> mute</p></div>
      <div><h3>COMBAT</h3>
        <p>Draw <b>5 cards</b>, gain <b>3 Energy</b> each turn. The badge above an enemy is its <b>intent</b>:
        ⚔ damage, 🛡 block, ⬆ buff, ✦ debuff. <b>Block</b> absorbs damage and fades next turn.</p>
        <p><b>Poison</b> ticks at the start of the victim's turn. <b>Weak</b> cuts attack damage by 25%.
        <b>Vulnerable</b> makes attacks deal 50% more. <b>Strength</b> adds damage to every hit —
        multi-hit cards love it. <b>Exhaust</b> cards leave the fight after one use.</p>
        <p>Potions (top right) are free actions. Relics work forever. A lean deck is a strong deck.</p></div>
    </div><button class="btn" data-action="close-modal" style="align-self:center">Back to the Stair</button>`;
  } else {
    const titles = { deck: `YOUR DECK (${S.deck.length})`, draw: 'DRAW PILE', discard: 'DISCARD PILE',
      exhaust: 'EXHAUSTED', upgrade: 'CHOOSE A CARD TO UPGRADE', remove: 'CHOOSE A CARD TO REMOVE' };
    let cards = S.deck;
    if (S.modal === 'draw') cards = S.combat ? S.combat.drawPile : [];
    if (S.modal === 'discard') cards = S.combat ? S.combat.discard : [];
    if (S.modal === 'exhaust') cards = S.combat ? S.combat.exhaust : [];
    const sorted = [...cards].sort((a, b) => cardById(a.id).name.localeCompare(cardById(b.id).name));
    const pickable = S.modal === 'upgrade' || S.modal === 'remove';
    inner = `<h2>${titles[S.modal] || 'CARDS'}</h2>
      <div class="deck-grid">${sorted.length
        ? sorted.map((inst) => cardHTML(inst, { cls: `mini ${pickable ? 'static pickable' : 'static'}`,
            action: pickable ? 'modal-pick' : '', idx: inst.uid })).join('')
        : '<p class="flavour">Nothing here.</p>'}</div>
      <button class="btn ghost" data-action="close-modal" style="align-self:center">${pickable ? 'Cancel' : 'Close'}</button>`;
  }
  return `<div id="modal-back" data-action="modal-back"><div class="modal panel" role="dialog" aria-modal="true">${inner}</div></div>`;
}

function render() {
  if (!S) { S = { screen: 'title', modal: null }; }
  const screens = {
    title: titleHTML, map: mapHTML, combat: combatHTML, reward: rewardHTML,
    shop: shopHTML, rest: restHTML, event: eventHTML, treasure: treasureHTML,
    victory: () => endHTML(true), defeat: () => endHTML(false),
  };
  stage.innerHTML = `${backdropSVG()}<canvas id="embers" width="1280" height="720"></canvas>
    ${hudHTML()}${(screens[S.screen] || titleHTML)()}${modalHTML()}
    <div id="vignette"></div><div id="toast" role="status"></div>`;
  statusEl.textContent = `LANTERNFALL — ${S.screen}${S.hp !== undefined ? `, ${S.hp} of ${S.maxhp} HP` : ''}`;
  startEmbers();
}

// ---------------------------------------------------------------- effects overlay
function stageScale() {
  const m = /scale\(([\d.]+)\)/.exec(stage.style.transform || '');
  return m ? parseFloat(m[1]) : 1;
}
function floater(ref, text, color, size = 28) {
  const el = stage.querySelector(`[data-fighter="${ref}"]`);
  if (!el) return;
  const scale = stageScale();
  const stageRect = stage.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  const div = document.createElement('div');
  div.className = 'floater';
  div.textContent = text;
  div.style.color = color;
  div.style.fontSize = `${size}px`;
  div.style.left = `${(rect.left - stageRect.left) / scale + rect.width / scale / 2 + (Math.random() * 36 - 18)}px`;
  div.style.top = `${(rect.top - stageRect.top) / scale + 26}px`;
  stage.appendChild(div);
  setTimeout(() => div.remove(), 1200);
}
function markHit(ref) {
  const el = stage.querySelector(`[data-fighter="${ref}"]`);
  if (!el) return;
  el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
}
function banner(text) {
  if (SHOT) return;
  requestAnimationFrame(() => {
    const el = document.getElementById('turn-banner');
    if (!el) return;
    el.textContent = text;
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  });
}
let toastTimer = null;
function toast(text) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

// Drifting lantern embers and rising bubbles over the backdrop.
let emberAnim = null;
function startEmbers() {
  const canvas = document.getElementById('embers');
  if (!canvas) return;
  const ctx2d = canvas.getContext('2d');
  const parts = Array.from({ length: 70 }, (_, i) => ({
    x: (i * 173) % 1280, y: (i * 271) % 720, r: 1 + (i % 3),
    vy: -0.14 - (i % 5) * 0.05, vx: Math.sin(i) * 0.12, warm: i % 3 !== 0, ph: i * 0.7,
  }));
  cancelAnimationFrame(emberAnim);
  let t = 0;
  const frame = () => {
    if (!document.body.contains(canvas)) return;
    t += 0.016;
    ctx2d.clearRect(0, 0, 1280, 720);
    for (const p of parts) {
      p.y += p.vy; p.x += p.vx + Math.sin(t + p.ph) * 0.14;
      if (p.y < -6) { p.y = 726; p.x = Math.random() * 1280; }
      const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + p.ph));
      ctx2d.beginPath();
      ctx2d.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx2d.fillStyle = p.warm ? `rgba(255,205,110,${alpha})` : `rgba(159,212,232,${alpha})`;
      ctx2d.fill();
    }
    emberAnim = requestAnimationFrame(frame);
  };
  frame();
}

// ---------------------------------------------------------------- input
function backToMap(note = '') {
  S.screen = 'map';
  S.reward = null; S.shop = null; S.event = null; S.treasure = null;
  saveGame();
  render();
  if (note) toast(note);
}

const actions = {
  'new-run': () => {
    const input = document.getElementById('seed-input');
    const typed = input && input.value.trim() ? parseInt(input.value.trim(), 10) : NaN;
    const seed = Number.isFinite(typed) ? typed : Math.floor(Math.random() * 900000 + 100000);
    localStorage.removeItem(SAVE_KEY);
    newRun(seed);
    startAmbient(); sfx.bell();
    render();
    toast(`The tower rearranges itself. Seed ${seed}.`);
  },
  'continue': () => { if (loadGame()) { startAmbient(); render(); } },
  'to-title': () => { S = { screen: 'title', modal: null }; render(); },
  'abandon': () => { localStorage.removeItem(SAVE_KEY); S = { screen: 'title', modal: null }; render(); },
  'help': () => { S.modal = 'help'; render(); },
  'deck': () => { S.modal = 'deck'; render(); },
  'pile': (el) => { S.modal = el.dataset.idx; render(); },
  'close-modal': () => { S.modal = null; S.modalPick = null; render(); },
  'modal-back': (el, ev) => { if (ev.target === el) actions['close-modal'](); },
  'mute': () => { setMuted(!isMuted()); render(); },
  'node': (el) => enterNode(S.map[+el.dataset.row][+el.dataset.col]),
  'card': (el) => { void playCard(+el.dataset.idx); },
  'target': (el) => {
    const idx = +el.dataset.idx;
    if (S.armedPotion >= 0) void usePotion(S.armedPotion, idx);
    else if (S.selected >= 0) void playCard(S.selected, idx);
  },
  'end-turn': () => { void endTurn(); },
  'potion': (el) => { void usePotion(+el.dataset.idx); },
  'reward-card': (el) => {
    const inst = S.reward.cards[+el.dataset.idx];
    S.deck.push(inst);
    sfx.card();
    backToMap(`Added ${cardById(inst.id).name} to your deck.`);
  },
  'skip-reward': () => backToMap(),
  'claim-relic': () => {
    gainRelic(S.reward.relic.id);
    S.reward.relicClaimed = true;
    sfx.buff(); render(); toast(`Relic claimed: ${S.reward.relic.name}`);
  },
  'claim-potion': () => {
    const slot = S.potions.indexOf(null);
    if (slot < 0) { toast('Your potion belt is full!'); return; }
    S.potions[slot] = S.reward.potion;
    S.reward.potionClaimed = true;
    sfx.potion(); render();
  },
  'buy-card': (el) => {
    const item = S.shop.cards[+el.dataset.idx];
    if (item.sold || S.gold < item.price) { toast('Not enough gold.'); return; }
    S.gold -= item.price; item.sold = true;
    S.deck.push(item.inst);
    sfx.coin(); render(); toast(`Bought ${cardById(item.inst.id).name}.`);
  },
  'buy-relic': (el) => {
    const item = S.shop.relics[+el.dataset.idx];
    if (item.sold || S.gold < item.price) { toast('Not enough gold.'); return; }
    S.gold -= item.price; item.sold = true;
    gainRelic(item.relic.id);
    sfx.buff(); render(); toast(`Relic gained: ${item.relic.name}`);
  },
  'buy-potion': () => {
    const item = S.shop.potion;
    const slot = S.potions.indexOf(null);
    if (slot < 0) { toast('Your potion belt is full!'); return; }
    if (item.sold || S.gold < item.price) { toast('Not enough gold.'); return; }
    S.gold -= item.price; item.sold = true;
    S.potions[slot] = item.id;
    sfx.potion(); render();
  },
  'buy-remove': () => {
    if (S.gold < S.shop.removePrice) { toast('Not enough gold.'); return; }
    S.modal = 'remove'; render();
  },
  'leave-room': () => backToMap(),
  'rest-heal': () => {
    const pct = hasRelic('teapot') ? 0.5 : 0.3;
    const amount = Math.round(S.maxhp * pct);
    heal(amount); sfx.heal();
    backToMap(`You rest and heal ${amount} HP.`);
  },
  'rest-upgrade': () => { S.modal = 'upgrade'; render(); },
  'modal-pick': (el) => {
    const uid = +el.dataset.idx;
    const inst = S.deck.find((c) => c.uid === uid);
    if (!inst) return;
    if (S.modal === 'upgrade') {
      if (inst.up) { toast('That card is already upgraded.'); return; }
      inst.up = true;
      S.modal = null; sfx.buff();
      backToMap(`Upgraded ${cardById(inst.id).name}!`);
    } else if (S.modal === 'remove') {
      S.gold -= S.shop.removePrice;
      S.shop.removeUsed = true;
      S.deck = S.deck.filter((c) => c.uid !== uid);
      S.modal = null; sfx.flame ? sfx.flame() : sfx.card();
      render(); toast(`Removed ${cardById(inst.id).name} from your deck.`);
    }
  },
  'event-choice': (el) => {
    const choice = S.event.choices[+el.dataset.idx];
    const notes = applyEventFx(choice.fx);
    sfx.coin();
    if (S.hp <= 0) return gameOver();
    backToMap(notes.length ? `✦ ${notes.join(' · ')}` : 'You move on, upward.');
  },
  'claim-treasure': () => {
    gainGold(S.treasure.gold);
    if (S.treasure.relic) gainRelic(S.treasure.relic.id);
    sfx.coin();
    backToMap(S.treasure.relic ? `Claimed ${S.treasure.relic.name} and ${S.treasure.gold} gold!` : `Claimed ${S.treasure.gold} gold!`);
  },
};

stage.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || !S) return;
  const fn = actions[el.dataset.action];
  if (fn) { ev.stopPropagation(); fn(el, ev); }
});
stage.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.action === 'node') {
    enterNode(S.map[+ev.target.dataset.row][+ev.target.dataset.col]);
  }
});
document.addEventListener('keydown', (ev) => {
  if (!S || ev.target.tagName === 'INPUT') return;
  const key = ev.key.toLowerCase();
  if (key === 'escape') {
    if (S.modal) actions['close-modal']();
    else if (S.selected >= 0 || S.armedPotion >= 0) { S.selected = -1; S.armedPotion = -1; render(); }
  } else if (key === 'm') actions.mute();
  else if (key === 'd' && S.screen !== 'title') actions.deck();
  else if (S.screen === 'combat' && !S.modal) {
    if (key === 'e' || key === 'enter') { ev.preventDefault(); void endTurn(); }
    else if (/^[1-9]$/.test(key)) void playCard(+key - 1);
  }
});

// Hover tooltips for relics, potions and map rooms.
let tooltipEl = null;
stage.addEventListener('mouseover', (ev) => {
  const el = ev.target.closest('[data-tip]');
  if (!el) { if (tooltipEl) { tooltipEl.remove(); tooltipEl = null; } return; }
  if (tooltipEl && tooltipEl.dataset.for === el.dataset.tipTitle) return;
  if (tooltipEl) tooltipEl.remove();
  tooltipEl = document.createElement('div');
  tooltipEl.className = 'tooltip';
  tooltipEl.dataset.for = el.dataset.tipTitle;
  tooltipEl.innerHTML = `<b>${esc(el.dataset.tipTitle)}</b>${esc(el.dataset.tip)}`;
  stage.appendChild(tooltipEl);
  const scale = stageScale();
  const sr = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const x = Math.min(990, Math.max(10, (r.left - sr.left) / scale - 60));
  const y = (r.bottom - sr.top) / scale + 10;
  tooltipEl.style.left = `${x}px`;
  tooltipEl.style.top = `${Math.min(620, y)}px`;
});
stage.addEventListener('mouseleave', () => { if (tooltipEl) { tooltipEl.remove(); tooltipEl = null; } });

// ---------------------------------------------------------------- stage scaling
function fit() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fit);

// ---------------------------------------------------------------- screenshot staging
// ?shot=combat|map|reward|boss&seed=N stages a real mid-run state through the
// same rules and renderer, so screenshots are honest renders of the game.
function stageShot(kind, seed) {
  newRun(seed);
  S.gold = 187;
  S.relics = ['brasskey', 'ember', 'seaglass', 'heartlocket'];
  S.potions = ['firepot', 'healpot', 'energypot'];
  S.deck.push(mkCard('harpoon'), mkCard('venom', true), mkCard('bulwark'), mkCard('stoke'),
    mkCard('undertow'), mkCard('oil'), mkCard('bell'), mkCard('expose'));
  if (kind === 'map') {
    // Walk a plausible path up the tower, marking rooms visited.
    let node = S.map[0][1];
    for (let r = 0; r < 5; r++) {
      node.visited = true;
      S.pos = { row: node.row, col: node.col };
      node = S.map[r + 1][node.next[0]];
    }
    S.floor = 5; S.hp = 59;
    S.stats = { kills: 11, cardsPlayed: 48, goldEarned: 264, elites: 1, turns: 31 };
    S.screen = 'map';
  } else if (kind === 'reward') {
    S.floor = 6; S.hp = 52;
    S.pos = { row: 5, col: 1 }; S.map[5][1].visited = true;
    S.reward = { gold: 46, potion: 'strpot', potionClaimed: false,
      cards: [mkCard('storm'), mkCard('tideheart'), mkCard('abyss')],
      relic: RELICS.find((r) => r.id === 'prism'), relicClaimed: false };
    S.screen = 'reward';
  } else if (kind === 'boss') {
    S.floor = 13; S.hp = 58; S.maxhp = 82;
    S.relics = ['brasskey', 'ember', 'whetstone', 'prism', 'ledger', 'bellclapper'];
    startCombat('boss');
    const C = S.combat;
    C.enemies[0].hp = 129;
    C.enemies[0].status = { poison: 6, weak: 0, vuln: 2, str: 2 };
    C.enemies[0].intent = C.enemies[0].def.moves[5]; // The Last Wave
    C.heroBlock = 14;
    C.heroStatus.str = 3; C.heroStatus.thorns = 3;
    C.turn = 7; C.energy = 4; C.heroStatus.energyPlus = 1;
    C.hand = [mkCard('bell', true), mkCard('leviathan'), mkCard('aegis'), mkCard('storm'), mkCard('oil')];
    C.discard = [mkCard('strike'), mkCard('guard')];
    C.hint = 'The Mother of Tides rears back — 22 damage incoming. Block, Keeper, block!';
  } else { // combat
    S.floor = 4; S.hp = 66;
    startCombat('battle');
    const C = S.combat;
    // A readable mid-fight: three foes, statuses up, block on, a full hand.
    const defs = ['angler', 'jelly', 'crab'].map((id) => ENEMIES.find((e) => e.id === id));
    C.enemies = defs.map((def, i) => ({ def, hp: [21, 16, 22][i], maxhp: [27, 20, 25][i],
      block: i === 2 ? 7 : 0, moveIdx: 1,
      status: [{ poison: 4, weak: 0, vuln: 1, str: 0 }, { poison: 0, weak: 1, vuln: 0, str: 1 },
        { poison: 0, weak: 0, vuln: 0, str: 0 }][i],
      intent: def.moves[[0, 0, 2][i]], dead: false }));
    C.heroBlock = 9;
    C.heroStatus.str = 2;
    C.turn = 3; C.energy = 3;
    C.hand = [mkCard('harpoon'), mkCard('venom', true), mkCard('bulwark'), mkCard('twin'), mkCard('flare', true)];
    C.discard = [mkCard('strike'), mkCard('guard'), mkCard('chart')];
    C.hint = 'Click a card, then click its target. The Choir Angler strikes for 8 — you have 9 Block.';
  }
  render();
}

// ---------------------------------------------------------------- boot
fit();
if (SHOT) {
  stageShot(SHOT, parseInt(params.get('seed') || '7', 10) || 7);
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
} else {
  S = { screen: 'title', modal: null };
  render();
}
