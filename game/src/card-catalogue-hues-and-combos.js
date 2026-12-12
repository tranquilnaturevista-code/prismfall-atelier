// The card catalogue: 30 original cards in three hues (ruby / teal / gold)
// plus wild prism cards. HUE IS THE GAME: playing the same hue back-to-back
// builds your Chain (+2 damage/block per link); breaking the hue at Chain 2+
// fires a Prism Burst into every enemy. Card text is generated from effects
// so the printed numbers always match what the engine does.
export const HUES = {
  ruby: { name: 'RUBY', color: '#e5486c', dark: '#7c1d38', glyph: '◆', note: 523.25 },
  teal: { name: 'TEAL', color: '#2ec4b6', dark: '#0f5f58', glyph: '●', note: 659.25 },
  gold: { name: 'GOLD', color: '#f2b234', dark: '#8a5a08', glyph: '▲', note: 783.99 },
  wild: { name: 'PRISM', color: '#b388ff', dark: '#4a2a7a', glyph: '✦', note: 987.77 },
};
// fx keys: dmg, hits, block, draw, energy, poison, weak, vuln, strength,
// heal, gold, all (hits every enemy), exhaust, retainBlock, chainGain
export const CARDS = [
  { id: 'shard-jab', name: 'Shard Jab', hue: 'ruby', cost: 1, type: 'Attack', rarity: 'starter', icon: '◆', fx: { dmg: 6 }, up: { dmg: 9 } },
  { id: 'cool-pane', name: 'Cool Pane', hue: 'teal', cost: 1, type: 'Skill', rarity: 'starter', icon: '▣', fx: { block: 6 }, up: { block: 9 } },
  { id: 'gilded-jab', name: 'Gilded Jab', hue: 'gold', cost: 1, type: 'Attack', rarity: 'starter', icon: '▲', fx: { dmg: 5, gold: 2 }, up: { dmg: 8, gold: 3 } },
  { id: 'prism-primer', name: 'Prism Primer', hue: 'wild', cost: 0, type: 'Skill', rarity: 'starter', icon: '✦', fx: { draw: 2 }, up: { draw: 3 } },
  { id: 'kiln-kiss', name: 'Kiln Kiss', hue: 'ruby', cost: 1, type: 'Attack', rarity: 'common', icon: '◆', fx: { dmg: 4, poison: 3 }, up: { dmg: 6, poison: 5 } },
  { id: 'double-cut', name: 'Twin Shears', hue: 'ruby', cost: 1, type: 'Attack', rarity: 'common', icon: '✂', fx: { dmg: 4, hits: 2 }, up: { dmg: 5, hits: 2 } },
  { id: 'furnace-swing', name: 'Furnace Swing', hue: 'ruby', cost: 2, type: 'Attack', rarity: 'common', icon: '◆', fx: { dmg: 13 }, up: { dmg: 18 } },
  { id: 'crackle', name: 'Crackle Glaze', hue: 'ruby', cost: 1, type: 'Attack', rarity: 'common', icon: '✸', fx: { dmg: 3, all: 1, vuln: 1 }, up: { dmg: 5, all: 1, vuln: 2 } },
  { id: 'anneal', name: 'Anneal', hue: 'teal', cost: 1, type: 'Skill', rarity: 'common', icon: '▣', fx: { block: 5, draw: 1 }, up: { block: 8, draw: 1 } },
  { id: 'tidewall', name: 'Tidewall', hue: 'teal', cost: 2, type: 'Skill', rarity: 'common', icon: '≋', fx: { block: 13 }, up: { block: 18 } },
  { id: 'siphon', name: 'Siphon Sip', hue: 'teal', cost: 1, type: 'Attack', rarity: 'common', icon: '●', fx: { dmg: 5, heal: 2 }, up: { dmg: 7, heal: 3 } },
  { id: 'mist-veil', name: 'Mist Veil', hue: 'teal', cost: 1, type: 'Skill', rarity: 'common', icon: '≋', fx: { block: 4, weak: 2 }, up: { block: 6, weak: 3 } },
  { id: 'coin-flip', name: 'Coin Flip Cut', hue: 'gold', cost: 0, type: 'Attack', rarity: 'common', icon: '▲', fx: { dmg: 4 }, up: { dmg: 7 } },
  { id: 'prospect', name: 'Prospect', hue: 'gold', cost: 1, type: 'Skill', rarity: 'common', icon: '▲', fx: { gold: 9, draw: 1 }, up: { gold: 14, draw: 1 } },
  { id: 'gilt-guard', name: 'Gilt Guard', hue: 'gold', cost: 1, type: 'Skill', rarity: 'common', icon: '▣', fx: { block: 7 }, up: { block: 10 } },
  { id: 'melt-coin', name: 'Melt a Coin', hue: 'gold', cost: 0, type: 'Skill', rarity: 'common', icon: '▲', fx: { energy: 1, exhaust: 1 }, up: { energy: 2, exhaust: 1 } },
  { id: 'ruby-rush', name: 'Ruby Rush', hue: 'ruby', cost: 1, type: 'Attack', rarity: 'uncommon', icon: '◆', fx: { dmg: 7, chainGain: 1 }, up: { dmg: 10, chainGain: 1 } },
  { id: 'venom-vial', name: 'Venom Vial', hue: 'teal', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '●', fx: { poison: 6 }, up: { poison: 9 } },
  { id: 'weak-point', name: 'Find the Seam', hue: 'gold', cost: 1, type: 'Skill', rarity: 'uncommon', icon: '◎', fx: { vuln: 3, draw: 1 }, up: { vuln: 4, draw: 2 } },
  { id: 'stoke', name: 'Stoke the Kiln', hue: 'ruby', cost: 1, type: 'Power', rarity: 'uncommon', icon: '◆', fx: { strength: 2 }, up: { strength: 3 } },
  { id: 'thick-glass', name: 'Thick Glass', hue: 'teal', cost: 1, type: 'Power', rarity: 'uncommon', icon: '▣', fx: { retainBlock: 1, block: 4 }, up: { retainBlock: 1, block: 7 } },
  { id: 'echo-shard', name: 'Echo Shard', hue: 'wild', cost: 1, type: 'Attack', rarity: 'uncommon', icon: '✦', fx: { dmg: 5, draw: 1 }, up: { dmg: 8, draw: 1 } },
  { id: 'spectrum', name: 'Full Spectrum', hue: 'wild', cost: 2, type: 'Attack', rarity: 'rare', icon: '✦', fx: { dmg: 9, all: 1, draw: 1 }, up: { dmg: 13, all: 1, draw: 2 } },
  { id: 'cathedral-fall', name: 'Cathedral Fall', hue: 'ruby', cost: 3, type: 'Attack', rarity: 'rare', icon: '◆', fx: { dmg: 24 }, up: { dmg: 32 } },
  { id: 'perfect-pane', name: 'Perfect Pane', hue: 'teal', cost: 2, type: 'Skill', rarity: 'rare', icon: '▣', fx: { block: 16, heal: 4 }, up: { block: 22, heal: 6 } },
  { id: 'jackpot', name: 'Jackpot Arc', hue: 'gold', cost: 2, type: 'Attack', rarity: 'rare', icon: '▲', fx: { dmg: 10, gold: 12 }, up: { dmg: 14, gold: 18 } },
  { id: 'chain-lightning', name: 'Chain Lightning', hue: 'wild', cost: 1, type: 'Attack', rarity: 'rare', icon: '✦', fx: { dmg: 3, hits: 3 }, up: { dmg: 4, hits: 3 } },
  { id: 'second-wind', name: 'Second Wind', hue: 'teal', cost: 0, type: 'Skill', rarity: 'uncommon', icon: '●', fx: { energy: 1, exhaust: 1 }, up: { energy: 1, draw: 1, exhaust: 1 } },
  { id: 'blood-price', name: 'Blood Price', hue: 'ruby', cost: 0, type: 'Skill', rarity: 'uncommon', icon: '◆', fx: { draw: 3, heal: -3, exhaust: 1 }, up: { draw: 4, heal: -3, exhaust: 1 } },
  { id: 'masterwork', name: 'Masterwork', hue: 'gold', cost: 2, type: 'Power', rarity: 'rare', icon: '▲', fx: { strength: 1, block: 8, draw: 1 }, up: { strength: 2, block: 10, draw: 1 } },
];
export const cardById = (id) => CARDS.find((c) => c.id === id);
export function cardFx(card) { return card.upgraded ? { ...card.fx, ...(cardById(card.id).up || {}) } : card.fx; }
export function makeCard(id, upgraded = false) {
  const base = cardById(id);
  return { ...base, fx: { ...base.fx }, upgraded, uid: Math.random().toString(36).slice(2, 9) };
}
export function starterDeck() {
  return [
    ...Array(4).fill('shard-jab'), ...Array(3).fill('cool-pane'),
    ...Array(2).fill('gilded-jab'), 'prism-primer',
  ].map((id) => makeCard(id));
}
export function cardText(card) {
  const f = cardFx(card); const parts = [];
  if (f.dmg) parts.push(`Deal <b>${f.dmg}</b>${f.hits > 1 ? ` × ${f.hits}` : ''} damage${f.all ? ' to <b>ALL</b> enemies' : ''}.`);
  if (f.block) parts.push(`Gain <b>${f.block}</b> Block.`);
  if (f.poison) parts.push(`Apply <b>${f.poison}</b> Poison.`);
  if (f.vuln) parts.push(`Apply <b>${f.vuln}</b> Vulnerable.`);
  if (f.weak) parts.push(`Apply <b>${f.weak}</b> Weak.`);
  if (f.strength) parts.push(`Gain <b>${f.strength}</b> Strength.`);
  if (f.draw) parts.push(`Draw <b>${f.draw}</b>.`);
  if (f.energy) parts.push(`Gain <b>${f.energy}</b> Energy.`);
  if (f.heal > 0) parts.push(`Heal <b>${f.heal}</b>.`);
  if (f.heal < 0) parts.push(`Lose <b>${-f.heal}</b> HP.`);
  if (f.gold) parts.push(`Gain <b>${f.gold}</b> gold.`);
  if (f.retainBlock) parts.push('Block no longer expires.');
  if (f.chainGain) parts.push('<b>+1 Chain</b> instantly.');
  if (f.exhaust) parts.push('<i>Exhaust.</i>');
  return parts.join(' ');
}
export const RELICS = [
  { id: 'lens', name: 'Focusing Lens', icon: '◎', text: 'Prism Bursts deal +6 damage.' },
  { id: 'apron', name: 'Kiln Apron', icon: '▣', text: 'Start each combat with 8 Block.' },
  { id: 'bellows', name: 'Brass Bellows', icon: '≋', text: '+1 Energy on your first turn.' },
  { id: 'piggy', name: 'Glass Piggy', icon: '▲', text: 'Gain 25 gold now. Combat gold +50%.' },
  { id: 'heart', name: 'Annealed Heart', icon: '♥', text: '+12 Max HP and heal 12.' },
  { id: 'gloves', name: 'Cutter Gloves', icon: '✂', text: 'Draw +1 card each turn.' },
  { id: 'vial', name: 'Bottomless Vial', icon: '●', text: 'Enemies start combat with 3 Poison.' },
  { id: 'crown', name: 'Prism Crown', icon: '✦', text: 'Chain bonus is +3 instead of +2.' },
];
export const POTIONS = [
  { id: 'fire', name: 'Fire Flask', icon: '◆', text: 'Deal 14 damage to the marked enemy.', price: 34 },
  { id: 'block', name: 'Pane Potion', icon: '▣', text: 'Gain 14 Block.', price: 30 },
  { id: 'energy', name: 'Spark Tonic', icon: '✦', text: 'Gain 2 Energy and draw 2.', price: 36 },
  { id: 'heal', name: 'Mending Draught', icon: '♥', text: 'Heal 14 HP.', price: 38 },
];
export const ENEMIES = [
  { id: 'mite', name: 'Glass Mite', icon: '◆', color: '#e5486c', hp: [24, 30], moves: [['attack', 7], ['attack', 9], ['block', 8]] },
  { id: 'imp', name: 'Soot Imp', icon: '▲', color: '#f2b234', hp: [26, 34], moves: [['attack', 8], ['weak', 1], ['attack', 11]] },
  { id: 'jelly', name: 'Coolant Jelly', icon: '●', color: '#2ec4b6', hp: [34, 42], moves: [['attack', 6], ['poison', 2], ['block', 10]] },
  { id: 'hound', name: 'Shard Hound', icon: '◆', color: '#e5486c', hp: [38, 46], moves: [['attack', 10], ['attack', 7], ['buff', 2]] },
  { id: 'acolyte', name: 'Kiln Acolyte', icon: '▲', color: '#f2b234', hp: [40, 48], moves: [['vuln', 1], ['attack', 12], ['block', 12]] },
  { id: 'golem', name: 'Pane Golem', icon: '▣', color: '#2ec4b6', hp: [55, 65], moves: [['attack', 13], ['block', 14], ['attack', 9]] },
  { id: 'duelist', name: 'Mirror Duelist', icon: '✦', color: '#b388ff', hp: [48, 56], moves: [['attack', 9], ['attack', 14], ['weak', 2]] },
  { id: 'elite-warden', name: 'ELITE · Vault Warden', icon: '▣', color: '#ff7a59', hp: [82, 92], elite: true, moves: [['attack', 15], ['buff', 2], ['attack', 11], ['block', 16]] },
  { id: 'elite-seraph', name: 'ELITE · Cracked Seraph', icon: '✦', color: '#ff7a59', hp: [76, 86], elite: true, moves: [['vuln', 2], ['attack', 17], ['poison', 3], ['attack', 12]] },
  { id: 'boss', name: 'THE KILN KING', icon: '♛', color: '#ff3860', hp: [138, 138], boss: true, moves: [['attack', 16], ['buff', 2], ['attack', 21], ['vuln', 2], ['attack', 13], ['block', 20]] },
];
