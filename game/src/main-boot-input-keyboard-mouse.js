// Boot + input: owns the run, routes every click and key, and keeps the
// floaters/banner on a short fuse so combat reads as snappy cause-and-effect.
// Mouse: click cards/enemies/rooms/buttons. Keyboard: 1-9 play a card,
// ←/→ change target, E/Enter/Space end turn, D deck, M mute, Esc close.
import { POTIONS, RELICS } from './card-catalogue-hues-and-combos.js';
import {
  EVENTS, endRun, endTurn, gainRelic, makeShop, newRun, playCard, startCombat, usePotion,
} from './combat-engine-energy-block-status.js';
import { render } from './render-cards-enemies-and-hud.js';
import { stagedScene } from './screenshot-scenes-staged-runs.js';
import { makeRng, seedFromText } from './seeded-random.js';
import { chime, thud } from './sound-synth-glass-chimes.js';

const root = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const ui = { deckOpen: false, pick: null, seedLabel: params.get('seed') || 'prismfall-1' };
let run;
let floaterTimer = null;

function freshRun(seedLabel) {
  const r = newRun(makeRng(seedFromText(seedLabel)), seedLabel);
  r.screen = 'title'; r.muted = run?.muted || false;
  return r;
}
function draw() { render(root, run, ui); }
function scheduleClear() {
  clearTimeout(floaterTimer);
  floaterTimer = setTimeout(() => {
    if (run.combat) { run.combat.floaters = []; run.combat.banner = null; draw(); }
  }, 1300);
}
function afterAction() { draw(); scheduleClear(); }
function toMap(message) {
  run.screen = 'map'; run.combat = null; run.reward = null; run.shop = null; run.event = null;
  if (message) run.message = message;
  draw();
}
function enterRoom(floor, index) {
  const node = run.map[floor][index];
  run.position = { floor, index };
  run.visited.push({ floor, index });
  chime('wild', 0, run.muted);
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') startCombat(run, node.type);
  else if (node.type === 'shop') { makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'rest') run.screen = 'rest';
  else { run.event = run.rng.pick(EVENTS); run.screen = 'event'; }
  draw();
}
const actions = {
  start() {
    const input = document.getElementById('seed-input');
    ui.seedLabel = input?.value.trim() || ui.seedLabel;
    const muted = run.muted;
    run = newRun(makeRng(seedFromText(ui.seedLabel)), ui.seedLabel);
    run.muted = muted; ui.pick = null; ui.deckOpen = false;
    chime('wild', 2, run.muted); draw();
  },
  again() { run = freshRun(`prismfall-${Math.floor(Math.random() * 99999)}`); ui.seedLabel = run.seedLabel; draw(); },
  mute() { run.muted = !run.muted; draw(); },
  deck() { ui.deckOpen = !ui.deckOpen; draw(); },
  room(el) { enterRoom(Number(el.dataset.floor), Number(el.dataset.index)); },
  target(el) {
    const i = Number(el.dataset.index);
    if (run.combat && !run.combat.enemies[i].dead) { run.combat.target = i; chime('teal', 0, run.muted); draw(); }
  },
  play(el) {
    const i = Number(el.dataset.index);
    const card = run.combat?.hand[i];
    if (card && playCard(run, i)) { chime(card.hue, run.combat?.chain || 0, run.muted); thud(run.muted); }
    afterAction();
  },
  'end-turn'() { thud(run.muted); endTurn(run); afterAction(); },
  potion(el) { usePotion(run, Number(el.dataset.index)); chime('wild', 1, run.muted); afterAction(); },
  'reward-card'(el) {
    const card = run.reward.cards[Number(el.dataset.index)];
    run.deck.push(card);
    if (run.reward.relic) gainRelic(run, run.reward.relic.id);
    toMap(`${card.name} joins your deck (${run.deck.length} cards). Choose the next room.`);
  },
  'reward-skip'() {
    if (run.reward.relic) gainRelic(run, run.reward.relic.id);
    toMap('You keep the deck lean. Choose the next room.');
  },
  'buy-card'(el) {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (!item.sold && run.gold >= item.price) { run.gold -= item.price; item.sold = true; run.deck.push(item.card); chime('gold', 1, run.muted); }
    draw();
  },
  'buy-relic'() {
    const r = run.shop.relic;
    if (r && !r.sold && run.gold >= r.price) { run.gold -= r.price; r.sold = true; gainRelic(run, r.id); chime('wild', 2, run.muted); }
    draw();
  },
  'buy-potion'() {
    const p = run.shop.potion;
    if (!p.sold && run.gold >= p.price && run.potions.length < 3) { run.gold -= p.price; p.sold = true; run.potions.push(p.id); }
    draw();
  },
  'shop-remove'() {
    if (!run.shop.removed && run.gold >= run.shop.removePrice) ui.pick = { mode: 'remove', returnTo: 'shop' };
    draw();
  },
  leave() { toMap('The stallkeeper waves. Onward and upward.'); },
  'rest-heal'() {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    toMap(`Rested. ♥ ${run.hp}/${run.maxHp}. Choose the next room.`);
  },
  'rest-upgrade'() { ui.pick = { mode: 'upgrade', returnTo: 'map' }; draw(); },
  'event-choice'(el) {
    const choice = run.event.choices[Number(el.dataset.index)];
    const result = choice.apply(run);
    if (run.hp <= 0) { endRun(run, false); draw(); return; }
    if (run.pendingRemove) { run.pendingRemove = false; ui.pick = { mode: 'remove', returnTo: 'map' }; draw(); return; }
    toMap(result);
  },
  'pick-card'(el) {
    const i = Number(el.dataset.index); const card = run.deck[i];
    if (ui.pick.mode === 'remove') {
      run.deck.splice(i, 1);
      if (ui.pick.returnTo === 'shop') { run.gold -= run.shop.removePrice; run.shop.removed = true; }
    } else card.upgraded = true;
    const back = ui.pick.returnTo; ui.pick = null;
    chime('wild', 2, run.muted);
    if (back === 'shop') { run.screen = 'shop'; draw(); }
    else toMap(ui.pick?.mode === 'remove' ? 'Card removed.' : `${card.name} upgraded. Choose the next room.`);
  },
  'pick-cancel'() {
    const back = ui.pick?.returnTo; ui.pick = null;
    if (back === 'shop') { run.screen = 'shop'; draw(); } else if (run.screen === 'rest') draw(); else toMap();
  },
};
root.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el);
});
addEventListener('keydown', (ev) => {
  if (ev.target.id === 'seed-input' && ev.key !== 'Enter') return;
  const key = ev.key.toLowerCase();
  if (key === 'm') return actions.mute();
  if (key === 'd' || key === 'escape') { ui.deckOpen = key === 'd' ? !ui.deckOpen : false; return draw(); }
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) return actions.start();
  if ((run.screen === 'victory' || run.screen === 'defeat') && key === 'enter') return actions.again();
  if (run.screen !== 'combat' || !run.combat) return;
  if (/^[1-9]$/.test(key)) {
    const i = Number(key) - 1;
    if (run.combat.hand[i]) actions.play({ dataset: { index: i } });
  } else if (key === 'e' || key === 'enter' || key === ' ') { ev.preventDefault(); actions['end-turn'](); }
  else if (key === 'arrowright' || key === 'arrowleft') {
    const alive = run.combat.enemies.map((e, i) => (e.dead ? -1 : i)).filter((i) => i >= 0);
    const at = alive.indexOf(run.combat.target);
    run.combat.target = alive[(at + (key === 'arrowright' ? 1 : alive.length - 1)) % alive.length];
    draw();
  }
});
addEventListener('resize', draw);
// Boot: a staged screenshot scene, or the title screen of a fresh run.
if (params.get('shot')) {
  run = stagedScene(params.get('shot'), seedFromText(params.get('seed') || 'prismfall'));
  draw();
  window.__shotReady = true;
} else {
  run = freshRun(ui.seedLabel);
  draw();
}
window.__prismfall = { get run() { return run; }, ui, actions };
export { POTIONS, RELICS };
