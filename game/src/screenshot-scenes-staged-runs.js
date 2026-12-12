// Deterministic staged scenes for screenshots (?shot=combat|map|reward|shop).
// Each builds a real mid-run state through the same engine a player uses —
// a chained hand against two intents, a braided map with a taken path, a
// card reward with a relic, and the gilded stall — so renders stay honest.
import { makeCard } from './card-catalogue-hues-and-combos.js';
import { gainRelic, makeShop, newRun, startCombat, winCombat } from './combat-engine-energy-block-status.js';
import { makeRng } from './seeded-random.js';

function midRun(seed) {
  const run = newRun(makeRng(seed), 'prismfall');
  run.hp = 62; run.gold = 186; run.score = 420; run.kills = 7;
  run.deck.push(makeCard('kiln-kiss'), makeCard('anneal', true), makeCard('ruby-rush'),
    makeCard('venom-vial'), makeCard('echo-shard'), makeCard('gilt-guard'), makeCard('crackle'));
  gainRelic(run, 'lens'); gainRelic(run, 'apron');
  run.potions = ['fire', 'energy'];
  // A taken path up the first four floors, standing at floor 5.
  let index = 1;
  for (let f = 0; f < 4; f++) {
    run.visited.push({ floor: f, index });
    index = run.map[f][index].next[0];
  }
  run.position = { floor: 4, index };
  run.visited.push({ floor: 4, index });
  return run;
}
export function stagedScene(kind, seed = 20261212) {
  const run = midRun(seed);
  if (kind === 'map') {
    run.screen = 'map';
    run.message = 'Four floors climbed. An ELITE guards a relic on the left — the shop on the right sells safety.';
    return run;
  }
  if (kind === 'shop') {
    run.position = { floor: 4, index: run.position.index };
    makeShop(run);
    run.screen = 'shop';
    return run;
  }
  if (kind === 'reward') {
    run.position = { floor: 5, index: 0 };
    startCombat(run, 'elite');
    run.combat.enemies.forEach((e) => { e.dead = true; e.hp = 0; });
    winCombat(run);
    if (!run.reward.relic) run.reward.relic = { id: 'crown' };
    run.reward.potion = 'heal';
    return run;
  }
  // combat (the cover): two enemies announcing intents, a ruby chain at x2
  // with the breaking teal card in hand, energy/piles/potions all visible.
  run.position = { floor: 5, index: 0 };
  startCombat(run, 'combat');
  const c = run.combat;
  c.enemies = c.enemies.slice(0, 2);
  while (c.enemies.length < 2) { startCombat(run, 'combat'); c.enemies = run.combat.enemies.slice(0, 2); }
  c.enemies[0].name = 'Shard Hound'; c.enemies[0].icon = '◆'; c.enemies[0].color = '#e5486c';
  c.enemies[0].hp = 31; c.enemies[0].maxHp = 44; c.enemies[0].vuln = 2; c.enemies[0].poison = 4;
  c.enemies[0].intent = { kind: 'attack', value: 12 };
  c.enemies[1].name = 'Kiln Acolyte'; c.enemies[1].icon = '▲'; c.enemies[1].color = '#f2b234';
  c.enemies[1].hp = 38; c.enemies[1].maxHp = 46; c.enemies[1].block = 8;
  c.enemies[1].intent = { kind: 'vuln', value: 2 };
  c.hand = [makeCard('ruby-rush'), makeCard('shard-jab', true), makeCard('cool-pane'),
    makeCard('echo-shard'), makeCard('gilded-jab')];
  c.energy = 2; c.chain = 2; c.lastHue = 'ruby'; c.block = 9; c.strength = 1; c.target = 0; c.turn = 3;
  c.banner = { text: '◆ CHAIN ×2  +4 — break hue to BURST!', hue: 'ruby' };
  c.floaters = [
    { who: c.enemies[0], text: '-13', color: '#ff5d73', big: true, id: 'a' },
    { who: 'player', text: '▣ +9', color: '#9fd8e8', big: false, id: 'b' },
  ];
  run.message = 'Ruby chain at ×2: one more ruby hits +6, or play TEAL to fire a Prism Burst into both!';
  run.screen = 'combat';
  return run;
}
