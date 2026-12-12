// Run state + combat engine. Pure logic, no DOM: the renderer reads this
// state and the floaters/log it emits. Statuses: Poison ticks at turn start,
// Vulnerable = +50% damage taken, Weak = -25% damage dealt, Strength adds
// flat damage, Block absorbs before HP.
import { CARDS, ENEMIES, POTIONS, RELICS, cardFx, makeCard, starterDeck } from './card-catalogue-hues-and-combos.js';
import { generateMap } from './run-map-branching-rooms.js';

export function newRun(rng, seedLabel) {
  return {
    rng, seedLabel, screen: 'map', floor: 0, position: null,
    map: generateMap(rng), visited: [],
    hp: 80, maxHp: 80, gold: 99, deck: starterDeck(),
    relics: [], potions: ['fire'], score: 0, kills: 0, combats: 0,
    combat: null, reward: null, shop: null, event: null, log: [],
    message: 'Choose your first room. Same colour in a row builds your CHAIN — break the colour to burst it!',
  };
}
export const hasRelic = (run, id) => run.relics.includes(id);

function spawnEnemy(rng, def, floor) {
  const hp = rng.int(def.hp[0], def.hp[1]) + Math.floor(floor * 1.0);
  return {
    ...def, hp, maxHp: hp, block: 0, poison: 0, weak: 0, vuln: 0, strength: 0,
    moveIndex: rng.int(0, def.moves.length - 1), intent: null, flash: 0, dead: false,
  };
}
function setIntent(e) {
  const [kind, value] = e.moves[e.moveIndex % e.moves.length];
  e.intent = { kind, value };
}
export function intentLabel(e) {
  const v = e.intent.value + (e.intent.kind === 'attack' ? e.strength : 0);
  return {
    attack: `⚔ ATTACK ${v}`, block: `▣ BLOCK ${v}`, buff: `↑ STRENGTH +${v}`,
    weak: `↓ WEAK ${v}`, vuln: `◎ VULNERABLE ${v}`, poison: `☠ POISON ${v}`,
  }[e.intent.kind];
}
export function startCombat(run, kind) {
  const rng = run.rng; const floor = run.position.floor;
  let defs;
  if (kind === 'boss') defs = [ENEMIES.find((e) => e.boss)];
  else if (kind === 'elite') defs = [rng.pick(ENEMIES.filter((e) => e.elite)), ...(floor > 5 ? [rng.pick(ENEMIES.slice(0, 5))] : [])];
  else {
    const pool = ENEMIES.filter((e) => !e.elite && !e.boss).slice(0, 3 + Math.min(4, floor));
    defs = floor < 2 ? [rng.pick(pool)] : [rng.pick(pool), rng.pick(pool)];
    if (floor >= 6 && rng.chance(0.4)) defs.push(rng.pick(pool.slice(0, 4)));
  }
  const enemies = defs.map((d) => spawnEnemy(rng, d, floor));
  enemies.forEach(setIntent);
  if (hasRelic(run, 'vial')) enemies.forEach((e) => { e.poison += 3; });
  run.combat = {
    kind, enemies, drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [], energy: 3, maxEnergy: 3, turn: 0,
    block: hasRelic(run, 'apron') ? 8 : 0, strength: 0, weak: 0, vuln: 0, poison: 0,
    retainBlock: false, chain: 0, lastHue: null, target: 0, busy: false,
    floaters: [], banner: null, played: 0,
  };
  run.combats++;
  run.screen = 'combat';
  beginTurn(run, true);
  run.message = kind === 'boss' ? 'The Kiln King rises. Break him with colour!' : 'Click a card to play it on the marked enemy. E = End Turn.';
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = run.rng.shuffle(c.discard); c.discard = [];
      floater(run, 'player', 'RESHUFFLE', '#b388ff');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
export function floater(run, who, text, color = '#fff', big = false) {
  run.combat?.floaters.push({ who, text, color, big, id: Math.random().toString(36).slice(2) });
}
function damageEnemy(run, e, raw, label = '') {
  if (e.dead) return;
  let dmg = Math.max(0, Math.round(raw * (e.vuln > 0 ? 1.5 : 1)));
  const blocked = Math.min(e.block, dmg); e.block -= blocked; dmg -= blocked;
  e.hp -= dmg; e.flash = Date.now();
  floater(run, e, dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? '#ff5d73' : '#9fd8e8', dmg >= 14);
  if (label) floater(run, e, label, '#ffd166');
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; e.hp = 0; run.kills++; run.score += e.boss ? 500 : e.elite ? 150 : 40;
    floater(run, e, 'SHATTERED!', '#ffd166', true);
  }
}
function damagePlayer(run, raw) {
  const c = run.combat;
  let dmg = Math.max(0, Math.round(raw * (c.vuln > 0 ? 1.5 : 1)));
  const blocked = Math.min(c.block, dmg); c.block -= blocked; dmg -= blocked;
  run.hp -= dmg;
  floater(run, 'player', dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg > 0 ? '#ff5d73' : '#9fd8e8', dmg >= 14);
}
export function beginTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  if (c.poison > 0) { run.hp -= c.poison; floater(run, 'player', `☠ -${c.poison}`, '#8be04e'); c.poison--; }
  if (!c.retainBlock) c.block = first ? c.block : 0;
  c.energy = c.maxEnergy + (first && hasRelic(run, 'bellows') ? 1 : 0);
  c.chain = 0; c.lastHue = null;
  drawCards(run, 5 + (hasRelic(run, 'gloves') ? 1 : 0));
  if (run.hp <= 0) endRun(run, false);
}
export function playCard(run, handIndex) {
  const c = run.combat; if (!c || c.busy) return false;
  const card = c.hand[handIndex]; if (!card || card.cost > c.energy) return false;
  const fx = cardFx(card);
  c.energy -= card.cost; c.hand.splice(handIndex, 1); c.played++;
  // --- the colour chain: same hue links, breaking hue bursts ---
  const chainPer = hasRelic(run, 'crown') ? 3 : 2;
  let bonus = 0;
  if (card.hue === 'wild') { bonus = c.chain * chainPer; }
  else if (c.lastHue === card.hue) {
    c.chain++; bonus = c.chain * chainPer;
    c.banner = { text: `CHAIN ×${c.chain}  +${bonus}`, hue: card.hue };
  } else if (c.lastHue && c.chain >= 2) {
    const burst = c.chain * 4 + (hasRelic(run, 'lens') ? 6 : 0);
    c.banner = { text: `✦ PRISM BURST ${burst} TO ALL!`, hue: 'wild' };
    c.enemies.filter((e) => !e.dead).forEach((e) => damageEnemy(run, e, burst, 'BURST'));
    c.chain = 0; bonus = 0;
  } else if (c.lastHue) { c.chain = 0; }
  if (card.hue !== 'wild') c.lastHue = card.hue;
  if (fx.chainGain) { c.chain += fx.chainGain; c.banner = { text: `CHAIN ×${c.chain}`, hue: card.hue }; }
  // --- effects ---
  const target = c.enemies[c.target]?.dead ? c.enemies.find((e) => !e.dead) : c.enemies[c.target];
  if (fx.dmg) {
    const per = Math.max(0, Math.round((fx.dmg + bonus + c.strength) * (c.weak > 0 ? 0.75 : 1)));
    const targets = fx.all ? c.enemies.filter((e) => !e.dead) : [target].filter(Boolean);
    for (let h = 0; h < (fx.hits || 1); h++) targets.forEach((e) => damageEnemy(run, e, per));
  }
  const statusTargets = fx.all ? c.enemies.filter((e) => !e.dead) : [target].filter(Boolean);
  if (fx.poison) statusTargets.forEach((e) => { e.poison += fx.poison; floater(run, e, `☠ ${e.poison}`, '#8be04e'); });
  if (fx.vuln) statusTargets.forEach((e) => { e.vuln += fx.vuln; floater(run, e, 'VULNERABLE', '#ffd166'); });
  if (fx.weak) statusTargets.forEach((e) => { e.weak += fx.weak; floater(run, e, 'WEAK', '#9fd8e8'); });
  if (fx.block) { c.block += fx.block + bonus; floater(run, 'player', `▣ +${fx.block + bonus}`, '#9fd8e8'); }
  if (fx.strength) { c.strength += fx.strength; floater(run, 'player', `↑ STR ${c.strength}`, '#ffd166'); }
  if (fx.retainBlock) c.retainBlock = true;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); floater(run, 'player', fx.heal > 0 ? `♥ +${fx.heal}` : `${fx.heal}`, '#7be495'); }
  if (fx.gold) { run.gold += fx.gold; floater(run, 'player', `▲ +${fx.gold}g`, '#ffd166'); }
  if (fx.draw) drawCards(run, fx.draw);
  (fx.exhaust ? c.exhaust : c.discard).push(card);
  if (c.enemies.every((e) => e.dead)) winCombat(run);
  else if (run.hp <= 0) endRun(run, false);
  return true;
}
export function usePotion(run, i) {
  const c = run.combat; const id = run.potions[i]; if (!c || !id) return;
  run.potions.splice(i, 1);
  const target = c.enemies[c.target]?.dead ? c.enemies.find((e) => !e.dead) : c.enemies[c.target];
  if (id === 'fire' && target) damageEnemy(run, target, 14, 'FLASK');
  if (id === 'block') { c.block += 14; floater(run, 'player', '▣ +14', '#9fd8e8'); }
  if (id === 'energy') { c.energy += 2; drawCards(run, 2); }
  if (id === 'heal') { run.hp = Math.min(run.maxHp, run.hp + 14); floater(run, 'player', '♥ +14', '#7be495'); }
  if (c.enemies.every((e) => e.dead)) winCombat(run);
}
export function endTurn(run) {
  const c = run.combat; if (!c || c.busy) return;
  c.discard.push(...c.hand); c.hand = [];
  for (const e of c.enemies) {
    if (e.dead) continue;
    if (e.poison > 0) { e.hp -= e.poison; floater(run, e, `☠ -${e.poison}`, '#8be04e'); e.poison--; if (e.hp <= 0) { e.dead = true; e.hp = 0; run.kills++; floater(run, e, 'SHATTERED!', '#ffd166', true); continue; } }
    e.block = 0;
    const { kind, value } = e.intent;
    if (kind === 'attack') damagePlayer(run, Math.round((value + e.strength) * (e.weak > 0 ? 0.75 : 1)));
    if (kind === 'block') { e.block += value; floater(run, e, `▣ +${value}`, '#9fd8e8'); }
    if (kind === 'buff') { e.strength += value; floater(run, e, `↑ STR +${value}`, '#ffd166'); }
    if (kind === 'weak') { c.weak += value; floater(run, 'player', 'WEAK', '#9fd8e8'); }
    if (kind === 'vuln') { c.vuln += value; floater(run, 'player', 'VULNERABLE', '#ffd166'); }
    if (kind === 'poison') { c.poison += value; floater(run, 'player', `☠ ${c.poison}`, '#8be04e'); }
    if (e.weak > 0) e.weak--; if (e.vuln > 0) e.vuln--;
    e.moveIndex++; setIntent(e);
    if (run.hp <= 0) { endRun(run, false); return; }
  }
  if (c.weak > 0) c.weak--; if (c.vuln > 0) c.vuln--;
  if (c.enemies.every((e) => e.dead)) { winCombat(run); return; }
  const keep = c.enemies.findIndex((e) => !e.dead); if (keep >= 0) c.target = keep;
  beginTurn(run);
}
function rewardCards(run, elite) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const picks = [];
  while (picks.length < 3) {
    const roll = run.rng.next();
    const rarity = elite ? (roll < 0.4 ? 'rare' : 'uncommon') : roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
    const card = makeCard(run.rng.pick(pool.filter((c) => c.rarity === rarity)).id);
    if (!picks.some((p) => p.id === card.id)) picks.push(card);
  }
  return picks;
}
export function winCombat(run) {
  const kind = run.combat.kind;
  run.score += 60 + run.combat.turn * 2;
  if (kind === 'boss') { run.score += run.hp * 5 + run.gold; endRun(run, true); return; }
  let gold = run.rng.int(14, 26) + (kind === 'elite' ? 30 : 0) + run.position.floor * 2;
  if (hasRelic(run, 'piggy')) gold = Math.round(gold * 1.5);
  run.gold += gold;
  run.hp = Math.min(run.maxHp, run.hp + 3); // shard-mending after every fight
  const relicPool = RELICS.filter((r) => !run.relics.includes(r.id));
  run.reward = {
    gold, cards: rewardCards(run, kind === 'elite'),
    relic: kind === 'elite' && relicPool.length ? run.rng.pick(relicPool) : null,
    potion: run.rng.chance(0.45) && run.potions.length < 3 ? run.rng.pick(POTIONS).id : null,
  };
  if (run.reward.potion) run.potions.push(run.reward.potion);
  run.screen = 'reward'; run.combat = null;
}
export function gainRelic(run, id) {
  if (run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'piggy') run.gold += 25;
  if (id === 'heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}
export function makeShop(run) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const cards = run.rng.shuffle(pool).slice(0, 5).map((c) => ({
    card: makeCard(c.id), price: c.rarity === 'rare' ? run.rng.int(120, 150) : c.rarity === 'uncommon' ? run.rng.int(70, 95) : run.rng.int(45, 65), sold: false,
  }));
  const relicPool = RELICS.filter((r) => !run.relics.includes(r.id));
  run.shop = {
    cards, relic: relicPool.length ? { ...run.rng.pick(relicPool), price: 140, sold: false } : null,
    potion: { ...run.rng.pick(POTIONS), sold: false }, removePrice: 60, removed: false,
  };
}
export const EVENTS = [
  { title: 'The Singing Window', text: 'A stained-glass window hums three notes — ruby, teal, gold. It wants an answer.', choices: [
    { label: 'Sing back (−6 HP, gain a rare card)', apply(run) { run.hp -= 6; run.deck.push(makeCard(run.rng.pick(CARDS.filter((c) => c.rarity === 'rare')).id)); return 'The window shatters into a card for your deck.'; } },
    { label: 'Take the loose gems (+45 gold)', apply(run) { run.gold += 45; return 'You pry out 45 gold of loose gems.'; } },
    { label: 'Rest in its light (heal 12)', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 12); return 'Coloured light knits your wounds.'; } } ] },
  { title: 'The Cutter’s Ghost', text: '“I can trim your deck, child. Or sharpen it. Not both.”', choices: [
    { label: 'Remove a card (free)', apply(run) { run.pendingRemove = true; return 'Choose a card to remove.'; } },
    { label: 'Upgrade a random card', apply(run) { const c = run.rng.pick(run.deck.filter((x) => !x.upgraded)); if (c) c.upgraded = true; return c ? `${c.name} gleams, upgraded.` : 'Nothing left to sharpen.'; } },
    { label: 'Leave (heal 6)', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 6); return 'You bow and back away.'; } } ] },
  { title: 'A Kiln, Still Warm', text: 'Something glitters in the ash. Something else breathes.', choices: [
    { label: 'Reach in (−8 HP, gain a relic)', apply(run) { run.hp -= 8; const pool = RELICS.filter((r) => !run.relics.includes(r.id)); if (pool.length) gainRelic(run, run.rng.pick(pool).id); return 'Burned fingers, priceless find.'; } },
    { label: 'Stoke it (upgrade 2 cards)', apply(run) { run.rng.shuffle(run.deck.filter((x) => !x.upgraded)).slice(0, 2).forEach((c) => { c.upgraded = true; }); return 'Two cards come out finer.'; } },
    { label: 'Walk on (+20 gold from the ash)', apply(run) { run.gold += 20; return 'You pocket warm coins.'; } } ] },
  { title: 'The Prism Shrine', text: 'Three bowls: blood, water, coin. The shrine trades fairly.', choices: [
    { label: 'Offer blood (−10 HP, +60 gold)', apply(run) { run.hp -= 10; run.gold += 60; return 'The gold bowl overflows.'; } },
    { label: 'Offer coin (−40 gold, heal 20)', apply(run) { if (run.gold < 40) return 'You cannot afford it.'; run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 20); return 'Warmth floods back.'; } },
    { label: 'Offer nothing (gain a potion)', apply(run) { if (run.potions.length < 3) run.potions.push(run.rng.pick(POTIONS).id); return 'The shrine respects honesty.'; } } ] },
];
export function endRun(run, won) {
  run.screen = won ? 'victory' : 'defeat';
  run.combat = null;
  try {
    const best = JSON.parse(localStorage.getItem('prismfall-best') || '{}');
    best.score = Math.max(best.score || 0, run.score);
    best.wins = (best.wins || 0) + (won ? 1 : 0);
    localStorage.setItem('prismfall-best', JSON.stringify(best));
    run.best = best;
  } catch { run.best = { score: run.score, wins: won ? 1 : 0 }; }
}
