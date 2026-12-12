// The branching run map: 10 floors of rooms ending at the Kiln King.
// Every floor offers a real choice — safer combat, an elite for a relic,
// a shop, a rest, or a strange event — and paths braid so routes cross.
export const ROOM = {
  combat: { icon: '⚔', label: 'Combat', color: '#e5486c' },
  elite: { icon: '♞', label: 'ELITE', color: '#ff7a59' },
  rest: { icon: '♥', label: 'Rest', color: '#2ec4b6' },
  shop: { icon: '▲', label: 'Shop', color: '#f2b234' },
  event: { icon: '?', label: 'Event', color: '#b388ff' },
  boss: { icon: '♛', label: 'BOSS', color: '#ff3860' },
};
export function generateMap(rng) {
  const floors = 10;
  const rows = [];
  for (let f = 0; f < floors; f++) {
    if (f === floors - 1) { rows.push([{ floor: f, col: 1, type: 'boss', next: [] }]); continue; }
    const count = f === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let c = 0; c < count; c++) {
      let type = 'combat';
      const roll = rng.next();
      if (f === 0) type = 'combat';
      else if (f === 4) type = ['rest', 'shop', 'event', 'combat'][c % 4];
      else if (f === 7) type = ['elite', 'rest', 'shop', 'event'][c % 4];
      else if (roll < 0.52) type = 'combat';
      else if (roll < 0.64 && f >= 2) type = 'elite';
      else if (roll < 0.76) type = 'event';
      else if (roll < 0.88) type = 'shop';
      else type = 'rest';
      row.push({ floor: f, col: c, type, next: [], visited: false });
    }
    rows.push(row);
  }
  // Braid edges: each node links to 1-2 nearest nodes on the next floor,
  // and every next-floor node is guaranteed at least one parent.
  for (let f = 0; f < floors - 1; f++) {
    const cur = rows[f]; const nxt = rows[f + 1];
    const xOf = (n, row) => (row.length === 1 ? 0.5 : n.col / (row.length - 1));
    for (const n of cur) {
      const sorted = [...nxt].sort((a, b) => Math.abs(xOf(a, nxt) - xOf(n, cur)) - Math.abs(xOf(b, nxt) - xOf(n, cur)));
      n.next = [nxt.indexOf(sorted[0])];
      if (sorted[1] && rng.chance(0.55)) n.next.push(nxt.indexOf(sorted[1]));
      n.next = [...new Set(n.next)].sort((a, b) => a - b);
    }
    nxt.forEach((n, i) => {
      if (!cur.some((p) => p.next.includes(i))) {
        const parent = [...cur].sort((a, b) => Math.abs(xOf(a, cur) - xOf(n, nxt)) - Math.abs(xOf(b, cur) - xOf(n, nxt)))[0];
        parent.next = [...new Set([...parent.next, i])].sort((a, b) => a - b);
      }
    });
  }
  return rows;
}
export function reachableNodes(run) {
  if (!run.position) return run.map[0].map((n, i) => ({ floor: 0, index: i, node: n }));
  const { floor, index } = run.position;
  if (floor >= run.map.length - 1) return [];
  return run.map[floor][index].next.map((i) => ({ floor: floor + 1, index: i, node: run.map[floor + 1][i] }));
}
