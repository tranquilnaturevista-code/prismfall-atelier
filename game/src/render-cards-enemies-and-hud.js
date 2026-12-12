// DOM renderer: every screen of the atelier — title, branching map, combat
// with readable enemy intents and a fanned hand, card rewards, shop, rest,
// events, deck view, victory/defeat. Buttons carry data-action attributes;
// the boot module owns all input (mouse + keyboard) and state changes.
import { HUES, POTIONS, RELICS, cardText } from './card-catalogue-hues-and-combos.js';
import { intentLabel } from './combat-engine-energy-block-status.js';
import { ROOM, reachableNodes } from './run-map-branching-rooms.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function cardHtml(card, attrs = '', extraClass = '', style = '') {
  const hue = HUES[card.hue];
  return `<div class="card ${extraClass}" ${attrs} style="--hue:${hue.color};--dark:${hue.dark};${style}" title="${esc(card.name)}">
    <div class="cost">${card.cost}</div><div class="hue-tag">${hue.glyph} ${hue.name}</div>
    <h3>${esc(card.name)}${card.upgraded ? ' +' : ''}</h3>
    <div class="art">${card.icon}</div><div class="type">${card.type} · ${card.rarity}</div>
    <p>${cardText(card)}</p></div>`;
}
function badges(o, isPlayer = false) {
  const b = [];
  if (o.block > 0) b.push(`<span class="badge block">▣ Block ${o.block}</span>`);
  if (o.poison > 0) b.push(`<span class="badge poison">☠ Poison ${o.poison}</span>`);
  if (o.weak > 0) b.push(`<span class="badge weak">↓ Weak ${o.weak}</span>`);
  if (o.vuln > 0) b.push(`<span class="badge vuln">◎ Vuln ${o.vuln}</span>`);
  if (o.strength > 0) b.push(`<span class="badge str">↑ Strength ${o.strength}</span>`);
  if (isPlayer && o.retainBlock) b.push('<span class="badge block">▣ Block kept</span>');
  return `<div class="badges">${b.join('')}</div>`;
}
function topbar(run) {
  const relics = run.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`;
  }).join('');
  return `<div class="topbar"><div class="logo">✦ PRISM<span>FALL</span></div>
    <div class="stat hp">♥ ${run.hp}/${run.maxHp}</div>
    <div class="stat gold">▲ ${run.gold} gold</div>
    <div class="stat floor">Floor ${run.position ? run.position.floor + 1 : 0}/10</div>
    <div class="stat">🂠 Deck ${run.deck.length}</div>
    <div class="relics">${relics}</div><div class="spacer"></div>
    <button class="btn ghost small" data-action="deck">Deck (D)</button>
    <button class="btn ghost small" data-action="mute">${run.muted ? 'Unmute (M)' : 'Mute (M)'}</button></div>`;
}
function titleScreen(run, ui) {
  let best = {};
  try { best = JSON.parse(localStorage.getItem('prismfall-best') || '{}'); } catch { /* fresh */ }
  return `<div class="panel" style="padding-top:34px">
    <div class="title-art">✦◆●▲✦</div>
    <h1>PRISM<span>FALL</span> ATELIER</h1>
    <p class="sub">You are <b>Wren the glassblower</b>. The Kiln King has seized the stained-glass atelier.
    Climb 10 floors of branching rooms, build your deck card by card, and shatter him with colour.</p>
    <div class="rules">
      <div class="rule"><b>◆ SAME COLOUR = CHAIN.</b> Play ruby after ruby: each link adds <b>+2 damage &amp; block</b> to that card.</div>
      <div class="rule"><b>✦ BREAK COLOUR = BURST.</b> Switch hue at Chain ×2+ and a <b>Prism Burst</b> hits <b>every</b> enemy.</div>
      <div class="rule"><b>⚔ READ THE INTENT.</b> Enemies announce their next move. Block it, poison it, or kill it first.</div>
    </div>
    <input class="seed" id="seed-input" value="${esc(ui.seedLabel)}" aria-label="Run seed">
    <button class="btn" data-action="start" style="font-size:24px;padding:13px 38px">▶ START RUN (Enter)</button>
    <p class="sub" style="margin-top:14px">Click cards or press 1–9 · click an enemy to mark your target · <b>E</b> end turn · <b>D</b> deck
    ${best.score ? ` · Best score ${best.score} · Wins ${best.wins || 0}` : ''}</p></div>`;
}
function mapScreen(run) {
  const W = 1100; const H = 500;
  const pos = (n, row) => ({
    x: row.length === 1 ? W / 2 : 130 + (n.col / (row.length - 1)) * (W - 260),
    y: H - 34 - n.floor * 48,
  });
  let lines = '';
  run.map.forEach((row, f) => {
    if (f >= run.map.length - 1) return;
    row.forEach((n) => {
      const a = pos(n, row);
      n.next.forEach((i) => {
        const b = pos(run.map[f + 1][i], run.map[f + 1]);
        const taken = run.visited.some((v) => v.floor === f && v.index === row.indexOf(n))
          && run.visited.some((v) => v.floor === f + 1 && v.index === i);
        lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${taken ? '#ffd166' : '#6b5ca5'}" stroke-width="${taken ? 5 : 3}" stroke-dasharray="${taken ? '' : '7 7'}" opacity="${taken ? 1 : .65}"/>`;
      });
    });
  });
  const reach = reachableNodes(run);
  let nodes = '';
  run.map.forEach((row, f) => row.forEach((n, i) => {
    const p = pos(n, row); const room = ROOM[n.type];
    const isReach = reach.some((r) => r.floor === f && r.index === i);
    const done = run.visited.some((v) => v.floor === f && v.index === i);
    nodes += `<div class="node ${n.type === 'boss' ? 'boss-node' : ''} ${done ? 'done' : ''} ${isReach ? 'reachable' : ''}"
      style="left:${p.x}px;top:${p.y}px;--c:${room.color}" ${isReach ? `data-action="room" data-floor="${f}" data-index="${i}"` : ''}
      title="${room.label}">${room.icon}<small>${room.label}</small></div>`;
  }));
  const legend = Object.values(ROOM).map((r) => `<span style="color:${r.color}">${r.icon} ${r.label}</span>`).join('');
  return `${topbar(run)}<div class="panel" style="padding:8px 44px 0">
    <h2>CHOOSE YOUR PATH TO THE KILN KING ♛</h2>
    <p class="sub" style="margin:2px auto 0">${esc(run.message)}</p>
    <div class="legend">${legend}</div></div>
    <div class="map-wrap" style="height:500px"><svg class="map-svg" viewBox="0 0 ${W} ${H}">${lines}</svg>${nodes}</div>`;
}
function combatScreen(run) {
  const c = run.combat;
  const enemies = c.enemies.map((e, i) => `
    <div class="enemy ${e.boss ? 'boss' : ''} ${e.dead ? 'dead' : ''} ${c.target === i && !e.dead ? 'targeted' : ''}"
      data-action="target" data-index="${i}" title="Mark as target">
      ${c.target === i && !e.dead ? '<div class="target-tag">▼ TARGET</div>' : ''}
      <span class="intent ${e.intent.kind}">${e.dead ? 'SHATTERED' : intentLabel(e)}</span>
      <div class="figure" style="color:${e.color}">${e.icon}</div>
      <div class="name">${esc(e.name)}</div>
      <div class="hpbar"><i style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></i><b>♥ ${e.hp}/${e.maxHp}</b></div>
      ${badges(e)}</div>`).join('');
  const mid = (c.hand.length - 1) / 2;
  const hand = c.hand.map((card, i) => cardHtml(card,
    `data-action="play" data-index="${i}"`,
    card.cost > c.energy ? 'unaffordable' : '',
    `transform:rotate(${(i - mid) * 4}deg) translateY(${Math.abs(i - mid) * 9}px)`)).join('');
  const floaters = c.floaters.map((f, i) => {
    const x = f.who === 'player' ? 170 : 1280 - 150 - (c.enemies.length - 1 - c.enemies.indexOf(f.who)) * 222;
    return `<div class="floater ${f.big ? 'big' : ''}" style="left:${x + (i % 3 - 1) * 34}px;bottom:${f.who === 'player' ? 205 : 255 + (i % 2) * 30}px;color:${f.color}">${esc(f.text)}</div>`;
  }).join('');
  const banner = c.banner ? `<div class="chain-banner" style="background:linear-gradient(90deg,${HUES[c.banner.hue].dark},${HUES[c.banner.hue].color},${HUES[c.banner.hue].dark})">${esc(c.banner.text)}</div>` : '';
  const potions = run.potions.map((id, i) => {
    const p = POTIONS.find((x) => x.id === id);
    return `<button class="potion" data-action="potion" data-index="${i}" title="${esc(p.name)} — ${esc(p.text)}">${p.icon}</button>`;
  }).join('');
  return `${topbar(run)}
  <div class="arena"><div class="floor-glow"></div>${banner}
    <div class="chain-meter"><div class="t">COLOUR CHAIN</div>
      <div class="v" style="color:${c.lastHue ? HUES[c.lastHue].color : '#f5ecd7'}">${c.lastHue ? `${HUES[c.lastHue].glyph} ×${c.chain}` : '— ×0'}</div>
      <div class="hint">Same hue: <b>+${2 + (run.relics.includes('crown') ? 1 : 0)} per link</b>.<br>Break hue at ×2+: <b>PRISM BURST</b> to all!</div></div>
    <div class="hero"><div class="figure">✦</div><div class="name">WREN, GLASSBLOWER</div>
      <div class="hpbar"><i style="width:${(run.hp / run.maxHp) * 100}%"></i><b>♥ ${run.hp}/${run.maxHp}</b></div>${badges(c, true)}</div>
    <div class="enemies">${enemies}</div>${floaters}
    <div class="message">${esc(run.message)}</div></div>
  <div class="hand-zone">
    <div class="energy"><div><b>${c.energy}/${c.maxEnergy}</b><br><small>ENERGY</small></div></div>
    <div class="pile draw"><div class="stack">${c.drawPile.length}</div><small>DRAW PILE</small></div>
    <div class="hand">${hand || '<p class="sub" style="padding-top:90px">Hand empty — end your turn.</p>'}</div>
    <div class="pile discard"><div class="stack">${c.discard.length}</div><small>DISCARD</small></div>
    <div class="potions">${potions}</div>
    <button class="btn endturn" data-action="end-turn">END TURN ⏎</button>
  </div>`;
}
function rewardScreen(run) {
  const r = run.reward;
  const relic = r.relic ? RELICS.find((x) => x.id === r.relic.id) : null;
  return `${topbar(run)}<div class="panel">
    <h2>✦ VICTORY! +${r.gold} GOLD ▲</h2>
    <p class="sub">${relic ? `The elite drops a relic: <b>${relic.icon} ${esc(relic.name)}</b> — ${esc(relic.text)}<br>` : ''}
    ${r.potion ? `You also pocket a <b>${esc(POTIONS.find((p) => p.id === r.potion).name)}</b>.<br>` : ''}
    Choose <b>one card</b> for your deck — or skip to keep it lean.</p>
    <div class="choices" style="margin-top:6px">${r.cards.map((card, i) => cardHtml(card, `data-action="reward-card" data-index="${i}"`)).join('')}</div>
    <p class="sub" style="margin-top:20px">Your deck now: <b style="color:#e5486c">◆ ${run.deck.filter((c) => c.hue === 'ruby').length} ruby</b> ·
    <b style="color:#2ec4b6">● ${run.deck.filter((c) => c.hue === 'teal').length} teal</b> ·
    <b style="color:#f2b234">▲ ${run.deck.filter((c) => c.hue === 'gold').length} gold</b> ·
    <b style="color:#b388ff">✦ ${run.deck.filter((c) => c.hue === 'wild').length} prism</b> — balance hues to chain <i>and</i> burst.</p>
    <p style="margin-top:10px"><button class="btn ghost" data-action="reward-skip">Skip card → back to map</button></p></div>`;
}
function shopScreen(run) {
  const s = run.shop;
  const items = s.cards.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
    ${cardHtml(item.card, `data-action="buy-card" data-index="${i}"`)}
    <div class="price">${item.sold ? 'SOLD' : `▲ ${item.price} gold`}</div></div>`).join('');
  return `${topbar(run)}<div class="panel" style="padding-top:14px">
    <h2>▲ THE GILDED STALL</h2>
    <p class="sub" style="margin-bottom:2px">“Fine panes, sharp shards. Gold only, Wren.” You have <b>▲ ${run.gold}</b>.</p>
    <div class="shop-row">${items}</div>
    <div class="choices" style="margin-top:14px">
      ${s.relic ? `<button class="choice-card ${s.relic.sold ? 'sold' : ''}" data-action="buy-relic" style="width:300px;padding:8px 12px;font-size:16px"><span class="big">${s.relic.icon}</span><b>${esc(s.relic.name)}</b><br>${esc(s.relic.text)}<div class="price">▲ ${s.relic.price} gold</div></button>` : ''}
      <button class="choice-card ${s.potion.sold ? 'sold' : ''}" data-action="buy-potion" style="width:300px;padding:8px 12px;font-size:16px"><span class="big">${s.potion.icon}</span><b>${esc(s.potion.name)}</b><br>${esc(s.potion.text)}<div class="price">▲ ${s.potion.price} gold</div></button>
      <button class="choice-card ${s.removed ? 'sold' : ''}" data-action="shop-remove" style="width:300px;padding:8px 12px;font-size:16px"><span class="big">✂</span><b>Card Removal</b><br>Cut one card from your deck forever.<div class="price">▲ ${s.removePrice} gold</div></button>
    </div>
    <p style="margin-top:14px"><button class="btn" data-action="leave">Leave shop → map</button></p></div>`;
}
function restScreen(run) {
  const heal = Math.round(run.maxHp * 0.3);
  return `${topbar(run)}<div class="panel" style="padding-top:60px">
    <div class="title-art" style="font-size:90px">♥</div><h2>A QUIET ANNEALING ROOM</h2>
    <p class="sub">Warmth, stillness, a workbench. Choose one — the climb continues after.</p>
    <div class="choices">
      <button class="choice-card" data-action="rest-heal"><span class="big">♥</span><b>Rest</b><br>Heal ${heal} HP (30% of max).<br>Now: ♥ ${run.hp}/${run.maxHp}</button>
      <button class="choice-card" data-action="rest-upgrade"><span class="big">✦</span><b>Smith</b><br>Upgrade one card in your deck — bigger numbers, same cost.</button>
    </div></div>`;
}
function eventScreen(run) {
  const ev = run.event;
  return `${topbar(run)}<div class="panel" style="padding-top:56px">
    <div class="title-art" style="font-size:90px">?</div><h2>${esc(ev.title).toUpperCase()}</h2>
    <p class="sub">${esc(ev.text)}</p>
    <div class="choices">${ev.choices.map((ch, i) => `<button class="choice-card" data-action="event-choice" data-index="${i}"><b>${esc(ch.label)}</b></button>`).join('')}</div></div>`;
}
function pickScreen(run, ui) {
  const mode = ui.pick.mode;
  return `${topbar(run)}<div class="panel" style="padding-top:16px">
    <h2>${mode === 'remove' ? '✂ CHOOSE A CARD TO REMOVE' : '✦ CHOOSE A CARD TO UPGRADE'}</h2>
    <p class="sub">Your deck has ${run.deck.length} cards. ${mode === 'upgrade' ? 'Upgraded cards show a + and bigger numbers.' : 'A leaner deck draws its best cards more often.'}</p>
    <div class="deck-grid" style="margin-top:4px">${run.deck.map((card, i) => cardHtml(card,
      mode === 'upgrade' && card.upgraded ? '' : `data-action="pick-card" data-index="${i}"`,
      mode === 'upgrade' && card.upgraded ? 'unaffordable' : '')).join('')}</div>
    <p style="margin-top:14px"><button class="btn ghost" data-action="pick-cancel">Cancel</button></p></div>`;
}
function endScreen(run, won) {
  return `<div class="panel" style="padding-top:64px">
    <div class="title-art">${won ? '♛✦♛' : '◆●▲'}</div>
    <h1>${won ? 'THE KILN KING <span>SHATTERS!</span>' : 'THE GLASS <span>CRACKS…</span>'}</h1>
    <p class="sub">${won
      ? 'Dawn pours through the restored window in ruby, teal and gold. The atelier is yours again, Wren.'
      : `Your run ends on floor ${(run.position?.floor ?? 0) + 1}. The shards remember every colour you chained.`}</p>
    <div class="rules" style="justify-content:center">
      <div class="rule" style="text-align:center"><b>SCORE</b><br><span style="font-size:34px">${run.score}</span></div>
      <div class="rule" style="text-align:center"><b>SHATTERED</b><br><span style="font-size:34px">${run.kills} foes</span></div>
      <div class="rule" style="text-align:center"><b>DECK / RELICS</b><br><span style="font-size:34px">${run.deck.length} cards · ${run.relics.length}</span></div>
      <div class="rule" style="text-align:center"><b>BEST</b><br><span style="font-size:34px">${run.best?.score ?? run.score}</span><br>${run.best?.wins ?? 0} wins</div>
    </div>
    <button class="btn" data-action="again" style="font-size:23px;padding:13px 36px">▶ NEW RUN (Enter)</button></div>`;
}
export function render(root, run, ui) {
  let html;
  if (ui.pick) html = pickScreen(run, ui);
  else if (run.screen === 'title') html = titleScreen(run, ui);
  else if (run.screen === 'map') html = mapScreen(run);
  else if (run.screen === 'combat') html = combatScreen(run);
  else if (run.screen === 'reward') html = rewardScreen(run);
  else if (run.screen === 'shop') html = shopScreen(run);
  else if (run.screen === 'rest') html = restScreen(run);
  else if (run.screen === 'event') html = eventScreen(run);
  else if (run.screen === 'victory') html = endScreen(run, true);
  else html = endScreen(run, false);
  if (ui.deckOpen && run.screen !== 'title') {
    html += `<div class="overlay"><h2>🂠 YOUR DECK (${run.deck.length} cards)</h2>
      <p class="sub" style="text-align:center">Ruby ◆ · Teal ● · Gold ▲ · Prism ✦ (wild — keeps your chain alive)</p>
      <div class="deck-grid">${run.deck.map((card) => cardHtml(card, '', 'static')).join('')}</div>
      <p style="text-align:center;margin-top:18px"><button class="btn" data-action="deck">Close (D / Esc)</button></p></div>`;
  }
  root.innerHTML = `<div class="frame" id="frame">${html}</div>`;
  const frame = root.querySelector('#frame');
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  frame.style.transform = `scale(${scale})`;
  const status = document.getElementById('status');
  if (status) status.textContent = run.screen === 'combat' && run.combat
    ? `Turn ${run.combat.turn}. Energy ${run.combat.energy}. Chain ${run.combat.chain}. Enemies: ${run.combat.enemies.map((e) => `${e.name} ${e.hp} HP, ${intentLabel(e)}`).join('; ')}`
    : run.message || run.screen;
}
