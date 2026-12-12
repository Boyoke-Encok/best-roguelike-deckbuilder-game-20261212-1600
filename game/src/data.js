// LANTERNFALL content tables: cards, enemies, relics, potions and events.
// Every name here is original to this game: a drowned lighthouse, its keeper,
// and the things that nest in the flooded stairwell below the bell.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

// fx keys: dmg, hits, block, draw, energy, poison, weak, vuln, str, heal,
// thorns, plating, drawPlus, energyPlus, exhaust (this card), all (hits everyone)
export const CARDS = [
  // --- starting deck ---
  { id: 'strike', name: 'Lantern Swing', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'lantern', hue: 38,
    fx: { dmg: 6 }, fxUp: { dmg: 9 }, desc: 'Deal 6 damage.', descUp: 'Deal 9 damage.' },
  { id: 'guard', name: 'Oilskin Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'shield', hue: 200,
    fx: { block: 5 }, fxUp: { block: 8 }, desc: 'Gain 5 Block.', descUp: 'Gain 8 Block.' },
  { id: 'flare', name: 'Signal Flare', cost: 2, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'flare', hue: 16,
    fx: { dmg: 9, vuln: 1 }, fxUp: { dmg: 12, vuln: 2 }, desc: 'Deal 9 damage. Apply 1 Vulnerable.', descUp: 'Deal 12 damage. Apply 2 Vulnerable.' },
  // --- common attacks ---
  { id: 'hook', name: 'Gaff Hook', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'hook', hue: 210,
    fx: { dmg: 7 }, fxUp: { dmg: 10 }, desc: 'Deal 7 damage.', descUp: 'Deal 10 damage.' },
  { id: 'twin', name: 'Twin Wick', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'flame', hue: 28,
    fx: { dmg: 4, hits: 2 }, fxUp: { dmg: 5, hits: 2 }, desc: 'Deal 4 damage twice.', descUp: 'Deal 5 damage twice.' },
  { id: 'sweep', name: 'Deck Sweep', cost: 1, type: 'attack', rarity: 'common', target: 'all', icon: 'wave', hue: 190,
    fx: { dmg: 5, all: 1 }, fxUp: { dmg: 7, all: 1 }, desc: 'Deal 5 damage to ALL enemies.', descUp: 'Deal 7 damage to ALL enemies.' },
  { id: 'brine', name: 'Brine Dart', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', icon: 'drop', hue: 160,
    fx: { dmg: 3, poison: 2 }, fxUp: { dmg: 4, poison: 3 }, desc: 'Deal 3 damage. Apply 2 Poison.', descUp: 'Deal 4 damage. Apply 3 Poison.' },
  { id: 'shove', name: 'Bulkhead Shove', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'wave', hue: 220,
    fx: { dmg: 5, block: 4 }, fxUp: { dmg: 7, block: 6 }, desc: 'Deal 5 damage. Gain 4 Block.', descUp: 'Deal 7 damage. Gain 6 Block.' },
  { id: 'dazzle', name: 'Dazzle Beam', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'beam', hue: 48,
    fx: { dmg: 4, weak: 1 }, fxUp: { dmg: 6, weak: 2 }, desc: 'Deal 4 damage. Apply 1 Weak.', descUp: 'Deal 6 damage. Apply 2 Weak.' },
  // --- common skills ---
  { id: 'brace', name: 'Brace the Hatch', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'shield', hue: 215,
    fx: { block: 8 }, fxUp: { block: 11 }, desc: 'Gain 8 Block.', descUp: 'Gain 11 Block.' },
  { id: 'chart', name: 'Read the Chart', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'chart', hue: 45,
    fx: { draw: 2 }, fxUp: { draw: 3 }, desc: 'Draw 2 cards.', descUp: 'Draw 3 cards.' },
  { id: 'trim', name: 'Trim the Wick', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: 'flame', hue: 36,
    fx: { energy: 1, exhaust: 1 }, fxUp: { energy: 2, exhaust: 1 }, desc: 'Gain 1 Energy. Exhaust.', descUp: 'Gain 2 Energy. Exhaust.' },
  { id: 'salt', name: 'Salt the Wound', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: 'drop', hue: 150,
    fx: { poison: 5 }, fxUp: { poison: 7 }, desc: 'Apply 5 Poison.', descUp: 'Apply 7 Poison.' },
  { id: 'fog', name: 'Fog Bank', cost: 1, type: 'skill', rarity: 'common', target: 'all', icon: 'fog', hue: 230,
    fx: { weak: 1, all: 1, block: 3 }, fxUp: { weak: 2, all: 1, block: 4 }, desc: 'ALL enemies gain 1 Weak. Gain 3 Block.', descUp: 'ALL enemies gain 2 Weak. Gain 4 Block.' },
  { id: 'ration', name: 'Hardtack Ration', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'heart', hue: 350,
    fx: { heal: 4, exhaust: 1 }, fxUp: { heal: 7, exhaust: 1 }, desc: 'Heal 4 HP. Exhaust.', descUp: 'Heal 7 HP. Exhaust.' },
  // --- uncommon ---
  { id: 'harpoon', name: 'Harpoon Line', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'hook', hue: 205,
    fx: { dmg: 14 }, fxUp: { dmg: 18 }, desc: 'Deal 14 damage.', descUp: 'Deal 18 damage.' },
  { id: 'undertow', name: 'Undertow', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: 'wave', hue: 185,
    fx: { dmg: 8, all: 1, weak: 1 }, fxUp: { dmg: 10, all: 1, weak: 1 }, desc: 'Deal 8 damage to ALL enemies. They gain 1 Weak.', descUp: 'Deal 10 damage to ALL enemies. They gain 1 Weak.' },
  { id: 'venom', name: 'Jelly Venom', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'jelly', hue: 280,
    fx: { dmg: 5, poison: 4 }, fxUp: { dmg: 7, poison: 6 }, desc: 'Deal 5 damage. Apply 4 Poison.', descUp: 'Deal 7 damage. Apply 6 Poison.' },
  { id: 'riposte', name: 'Brass Riposte', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'sword', hue: 42,
    fx: { dmg: 6, draw: 1 }, fxUp: { dmg: 8, draw: 1 }, desc: 'Deal 6 damage. Draw 1 card.', descUp: 'Deal 8 damage. Draw 1 card.' },
  { id: 'bulwark', name: 'Iron Bulwark', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'shield', hue: 225,
    fx: { block: 14 }, fxUp: { block: 18 }, desc: 'Gain 14 Block.', descUp: 'Gain 18 Block.' },
  { id: 'stoke', name: 'Stoke the Lamp', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'flame', hue: 24,
    fx: { str: 2 }, fxUp: { str: 3 }, desc: 'Gain 2 Strength.', descUp: 'Gain 3 Strength.' },
  { id: 'barnacles', name: 'Barnacle Coat', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'shell', hue: 170,
    fx: { thorns: 3 }, fxUp: { thorns: 4 }, desc: 'Whenever you are attacked, deal 3 damage back.', descUp: 'Whenever you are attacked, deal 4 damage back.' },
  { id: 'plating', name: 'Copper Plating', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'shield', hue: 30,
    fx: { plating: 3 }, fxUp: { plating: 4 }, desc: 'At the start of your turn, gain 3 Block.', descUp: 'At the start of your turn, gain 4 Block.' },
  { id: 'expose', name: 'Expose the Soft Part', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: 'eye', hue: 320,
    fx: { vuln: 2 }, fxUp: { vuln: 3 }, desc: 'Apply 2 Vulnerable.', descUp: 'Apply 3 Vulnerable.' },
  { id: 'secondwind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'wind', hue: 140,
    fx: { block: 6, draw: 1 }, fxUp: { block: 8, draw: 2 }, desc: 'Gain 6 Block. Draw 1 card.', descUp: 'Gain 8 Block. Draw 2 cards.' },
  { id: 'oil', name: 'Whale Oil', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'drop', hue: 44,
    fx: { energy: 1, draw: 1, exhaust: 1 }, fxUp: { energy: 1, draw: 2, exhaust: 1 }, desc: 'Gain 1 Energy. Draw 1 card. Exhaust.', descUp: 'Gain 1 Energy. Draw 2 cards. Exhaust.' },
  // --- rare ---
  { id: 'bell', name: 'Toll the Drowned Bell', cost: 3, type: 'attack', rarity: 'rare', target: 'all', icon: 'bell', hue: 46,
    fx: { dmg: 16, all: 1, vuln: 1 }, fxUp: { dmg: 20, all: 1, vuln: 2 }, desc: 'Deal 16 damage to ALL enemies. They gain 1 Vulnerable.', descUp: 'Deal 20 damage to ALL enemies. They gain 2 Vulnerable.' },
  { id: 'leviathan', name: 'Leviathan Spear', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'sword', hue: 195,
    fx: { dmg: 22 }, fxUp: { dmg: 28 }, desc: 'Deal 22 damage.', descUp: 'Deal 28 damage.' },
  { id: 'storm', name: 'Storm Lantern', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'bolt', hue: 55,
    fx: { dmg: 5, hits: 3 }, fxUp: { dmg: 6, hits: 3 }, desc: 'Deal 5 damage 3 times.', descUp: 'Deal 6 damage 3 times.' },
  { id: 'tideheart', name: 'Tideheart', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'heart', hue: 340,
    fx: { energyPlus: 1 }, fxUp: { energyPlus: 1, drawPlus: 1 }, desc: 'Gain 1 Energy at the start of each turn.', descUp: 'Gain 1 Energy and draw 1 extra card each turn.' },
  { id: 'lens', name: 'Fresnel Lens', cost: 1, type: 'power', rarity: 'rare', target: 'self', icon: 'beam', hue: 50,
    fx: { drawPlus: 1 }, fxUp: { drawPlus: 1, str: 1 }, desc: 'Draw 1 extra card each turn.', descUp: 'Draw 1 extra card each turn. Gain 1 Strength.' },
  { id: 'abyss', name: 'Abyssal Bloom', cost: 2, type: 'skill', rarity: 'rare', target: 'all', icon: 'jelly', hue: 265,
    fx: { poison: 6, all: 1 }, fxUp: { poison: 9, all: 1 }, desc: 'Apply 6 Poison to ALL enemies.', descUp: 'Apply 9 Poison to ALL enemies.' },
  { id: 'aegis', name: 'Aegis of the Keeper', cost: 2, type: 'skill', rarity: 'rare', target: 'self', icon: 'shield', hue: 52,
    fx: { block: 12, draw: 2 }, fxUp: { block: 16, draw: 2 }, desc: 'Gain 12 Block. Draw 2 cards.', descUp: 'Gain 16 Block. Draw 2 cards.' },
  { id: 'reckoning', name: 'Reckoning Tide', cost: 1, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'wave', hue: 175,
    fx: { dmg: 8, energy: 1 }, fxUp: { dmg: 11, energy: 1 }, desc: 'Deal 8 damage. Gain 1 Energy.', descUp: 'Deal 11 damage. Gain 1 Energy.' },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);
export const REWARD_POOL = CARDS.filter((c) => c.rarity !== 'starter');

// Moves: kind attack/defend/buff/debuff/mixed; dmg per hit, hits, block, str, weak, vuln, poison
export const ENEMIES = [
  { id: 'crab', name: 'Cistern Crab', art: 'crab', hp: [20, 25], hue: 14, moves: [
    { kind: 'attack', dmg: 5, label: 'Claw Snap' }, { kind: 'defend', block: 7, label: 'Shell Up' },
    { kind: 'attack', dmg: 7, label: 'Crusher Claw' }] },
  { id: 'eel', name: 'Sluice Eel', art: 'eel', hp: [17, 22], hue: 150, moves: [
    { kind: 'attack', dmg: 3, hits: 2, label: 'Double Bite' }, { kind: 'debuff', weak: 1, label: 'Numbing Slime' },
    { kind: 'attack', dmg: 8, label: 'Coil Strike' }] },
  { id: 'jelly', name: 'Lantern Jelly', art: 'jelly', hp: [15, 20], hue: 285, moves: [
    { kind: 'debuff', poison: 3, label: 'Stinging Drift' }, { kind: 'attack', dmg: 5, label: 'Tentacle Lash' },
    { kind: 'buff', str: 1, label: 'Brighten' }] },
  { id: 'snail', name: 'Vault Snail', art: 'snail', hp: [27, 33], hue: 95, moves: [
    { kind: 'defend', block: 10, label: 'Withdraw' }, { kind: 'attack', dmg: 6, label: 'Shell Ram' },
    { kind: 'mixed', dmg: 5, block: 6, label: 'Grinding Advance' }] },
  { id: 'angler', name: 'Choir Angler', art: 'angler', hp: [23, 29], hue: 230, moves: [
    { kind: 'attack', dmg: 8, label: 'Lure and Lunge' }, { kind: 'debuff', vuln: 1, label: 'Hypnotic Glow' },
    { kind: 'attack', dmg: 4, hits: 2, label: 'Snapping Hymn' }] },
  { id: 'ray', name: 'Shroud Ray', art: 'ray', hp: [21, 27], hue: 260, moves: [
    { kind: 'attack', dmg: 7, label: 'Wing Buffet' }, { kind: 'debuff', weak: 1, vuln: 1, label: 'Cold Shadow' },
    { kind: 'attack', dmg: 5, hits: 2, label: 'Tail Lashes' }] },
  { id: 'mimic', name: 'Strongbox Mimic', art: 'mimic', hp: [28, 34], hue: 40, moves: [
    { kind: 'attack', dmg: 9, label: 'Lid Slam' }, { kind: 'buff', str: 2, label: 'Greed Swells' },
    { kind: 'attack', dmg: 6, label: 'Coin Spray' }] },
  { id: 'keeper', name: 'The Other Keeper', art: 'keeper', hp: [34, 40], hue: 200, moves: [
    { kind: 'attack', dmg: 8, label: 'Lantern Swing' }, { kind: 'defend', block: 9, label: 'Oilskin Guard' },
    { kind: 'mixed', dmg: 6, weak: 1, label: 'Dazzle Beam' }] },
  // elites
  { id: 'octo', name: 'Bell-Ringer Octopus', art: 'octopus', hp: [64, 72], hue: 320, elite: true, moves: [
    { kind: 'attack', dmg: 5, hits: 3, label: 'Eightfold Toll' }, { kind: 'debuff', weak: 2, label: 'Ink Cloud' },
    { kind: 'attack', dmg: 14, label: 'Crushing Embrace' }, { kind: 'buff', str: 2, label: 'Ring Louder' }] },
  { id: 'turtle', name: 'Breakwater Turtle', art: 'turtle', hp: [78, 88], hue: 130, elite: true, moves: [
    { kind: 'defend', block: 16, label: 'Living Breakwater' }, { kind: 'attack', dmg: 12, label: 'Harbour Ram' },
    { kind: 'mixed', dmg: 9, block: 9, label: 'Rolling Swell' }] },
  { id: 'widow', name: 'Widow of the Stair', art: 'widow', hp: [58, 66], hue: 275, elite: true, moves: [
    { kind: 'debuff', poison: 5, label: 'Widow\'s Kiss' }, { kind: 'attack', dmg: 7, hits: 2, label: 'Veil Strikes' },
    { kind: 'debuff', vuln: 2, label: 'Mourning Gaze' }, { kind: 'attack', dmg: 16, label: 'Final Farewell' }] },
  // boss
  { id: 'leviathan', name: 'MOTHER OF TIDES', art: 'leviathan', hp: [168, 168], hue: 190, boss: true, moves: [
    { kind: 'attack', dmg: 12, label: 'Tidal Maw' }, { kind: 'debuff', weak: 1, vuln: 1, label: 'Drowning Song' },
    { kind: 'attack', dmg: 6, hits: 3, label: 'Three Waves' }, { kind: 'buff', str: 2, label: 'The Tide Rises' },
    { kind: 'mixed', dmg: 11, block: 12, label: 'Reef Armour' }, { kind: 'attack', dmg: 20, label: 'The Last Wave' }] },
];

export const RELICS = [
  { id: 'brasskey', name: 'Brass Stair Key', icon: 'key', desc: 'Start each combat with 6 Block.', hook: 'startBlock', val: 6 },
  { id: 'ember', name: 'Undying Ember', icon: 'flame', desc: 'Gain 1 extra Energy on your first turn of each combat.', hook: 'firstEnergy', val: 1 },
  { id: 'compass', name: 'Drowned Compass', icon: 'compass', desc: 'Draw 1 extra card on your first turn of each combat.', hook: 'firstDraw', val: 1 },
  { id: 'coinpurse', name: 'Sunken Coin Purse', icon: 'coin', desc: 'Gain 25% more gold from battles.', hook: 'goldBonus', val: 0.25 },
  { id: 'heartlocket', name: 'Heart Locket', icon: 'heart', desc: 'Heal 4 HP after each battle.', hook: 'healAfter', val: 4 },
  { id: 'whetstone', name: 'Whetstone', icon: 'sword', desc: 'Start each combat with 1 Strength.', hook: 'startStr', val: 1 },
  { id: 'seaglass', name: 'Sea Glass Eye', icon: 'eye', desc: 'Enemies start combat with 1 Vulnerable.', hook: 'startVuln', val: 1 },
  { id: 'anchor', name: 'Pocket Anchor', icon: 'anchor', desc: 'Start each combat with 10 Block, but draw 1 fewer card on turn one.', hook: 'anchor', val: 10 },
  { id: 'teapot', name: 'Keeper\'s Teapot', icon: 'heart', desc: 'Resting heals 50% instead of 30%.', hook: 'restHeal', val: 0.5 },
  { id: 'prism', name: 'Storm Prism', icon: 'bolt', desc: 'At the start of each combat, deal 6 damage to ALL enemies.', hook: 'startDmgAll', val: 6 },
  { id: 'ledger', name: 'Waterlogged Ledger', icon: 'chart', desc: 'Card rewards offer 4 choices instead of 3.', hook: 'rewardChoice', val: 4 },
  { id: 'bellclapper', name: 'Bell Clapper', icon: 'bell', desc: 'Your first Attack each combat deals 8 extra damage.', hook: 'firstAttack', val: 8 },
  { id: 'vial', name: 'Venom Vial', icon: 'drop', desc: 'Poison you apply is increased by 1.', hook: 'poisonAmp', val: 1 },
  { id: 'sails', name: 'Canvas Sails', icon: 'wind', desc: 'Gain 1 extra Energy every third turn.', hook: 'thirdEnergy', val: 1 },
];

export const POTIONS = [
  { id: 'healpot', name: 'Restorative Tonic', icon: 'heart', hue: 350, desc: 'Heal 15 HP.' },
  { id: 'firepot', name: 'Alchemist\'s Fire', icon: 'flame', hue: 20, desc: 'Deal 15 damage to an enemy.' },
  { id: 'blockpot', name: 'Stonebrew', icon: 'shield', hue: 210, desc: 'Gain 12 Block.' },
  { id: 'energypot', name: 'Lightning Draught', icon: 'bolt', hue: 52, desc: 'Gain 2 Energy.' },
  { id: 'strpot', name: 'Giant\'s Rum', icon: 'sword', hue: 35, desc: 'Gain 2 Strength this combat.' },
  { id: 'poisonpot', name: 'Widow\'s Vintage', icon: 'drop', hue: 150, desc: 'Apply 8 Poison to an enemy.' },
];

export const EVENTS = [
  { id: 'shrine', title: 'The Shrine of Small Hours', art: 'shrine',
    text: 'A niche in the stairwell holds a brass shrine, still dry above the waterline. Someone has left a coin, a tooth, and a folded note that reads only: "for the next keeper."',
    choices: [
      { label: 'Leave 40 gold', sub: 'The shrine approves of generosity.', fx: { gold: -40, heal: 18 } },
      { label: 'Take the offerings', sub: 'Gain 70 gold. The dark notices.', fx: { gold: 70, hurt: 6 } },
      { label: 'Read the note aloud', sub: 'A card in your deck is Upgraded.', fx: { upgradeRandom: 1 } },
    ] },
  { id: 'flooded', title: 'The Flooded Archive', art: 'archive',
    text: 'Ledgers swell like sponges on drowned shelves. One drawer is still sealed with wax, and something inside it is knocking, politely, in threes.',
    choices: [
      { label: 'Force the drawer', sub: 'Gain a random Relic. Take 8 damage.', fx: { relic: 1, hurt: 8 } },
      { label: 'Salvage the dry pages', sub: 'Add a random card to your deck.', fx: { card: 1 } },
      { label: 'Knock back, then leave', sub: 'Heal 10 HP. Politeness pays.', fx: { heal: 10 } },
    ] },
  { id: 'gull', title: 'The Gull With One Eye', art: 'gull',
    text: 'A gull the size of a rowing boat regards you from a railing. In its beak: a brass key. In its eye: a price.',
    choices: [
      { label: 'Trade a card for the key', sub: 'Remove a random card. Gain a Relic.', fx: { removeRandom: 1, relic: 1 } },
      { label: 'Offer 50 gold', sub: 'Gain a Relic.', fx: { gold: -50, relic: 1 } },
      { label: 'Shoo it away', sub: 'Nothing happens. It remembers this.', fx: {} },
    ] },
  { id: 'mirror', title: 'The Still Mirror', art: 'mirror',
    text: 'The floodwater here is perfectly still, and your reflection is holding a lantern you do not own, smiling a half-second before you do.',
    choices: [
      { label: 'Step through', sub: 'Lose 10 HP. Gain 10 Max HP.', fx: { hurt: 10, maxhp: 10 } },
      { label: 'Smash the surface', sub: 'Add a rare card to your deck.', fx: { rareCard: 1 } },
      { label: 'Look away', sub: 'Heal 6 HP.', fx: { heal: 6 } },
    ] },
  { id: 'wreck', title: 'The Wreck of the Amaranth', art: 'wreck',
    text: 'A little cargo boat is wedged across the stairs, its hold full of lamp oil, rope, and one locked strongbox that ticks when the tower sways.',
    choices: [
      { label: 'Pry open the strongbox', sub: 'Gain 90 gold. Take 5 damage.', fx: { gold: 90, hurt: 5 } },
      { label: 'Take the lamp oil', sub: 'Gain 2 random Potions.', fx: { potions: 2 } },
      { label: 'Rest in the cabin', sub: 'Heal 14 HP.', fx: { heal: 14 } },
    ] },
  { id: 'choir', title: 'The Drowned Choir', art: 'choir',
    text: 'From below the waterline comes singing in perfect harmony. The words are almost your name. The harmony is almost an invitation.',
    choices: [
      { label: 'Sing the low part', sub: 'Upgrade 2 random cards.', fx: { upgradeRandom: 2 } },
      { label: 'Cover your ears', sub: 'Gain 30 gold found on the step.', fx: { gold: 30 } },
      { label: 'Answer with the bell', sub: 'Take 7 damage. Gain a rare card.', fx: { hurt: 7, rareCard: 1 } },
    ] },
];
