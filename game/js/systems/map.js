/** map.js — one dense act: 13 floors of branching rooms ending at the boss.
 *  Battle / elite / event / rest / shop / treasure, chosen by the player. */
export const NODE_META = {
  battle:   { glyph:"⚔", label:"Battle" },
  elite:    { glyph:"♛", label:"ELITE" },
  event:    { glyph:"?", label:"Event" },
  rest:     { glyph:"♨", label:"Rest" },
  shop:     { glyph:"◉", label:"Shop" },
  treasure: { glyph:"⬢", label:"Treasure" },
  boss:     { glyph:"♚", label:"THE LEDGER KING" },
};

export function generateMap(rng) {
  const floors = 13, nodes = [], byFloor = [];
  for (let f = 0; f < floors; f++) {
    const count = f === 0 ? 3 : f === floors - 1 ? 1 : rng.int(2, 3);
    const row = [];
    for (let i = 0; i < count; i++) {
      const node = {
        id: `f${f}n${i}`, floor: f, col: i, cols: count,
        type: typeForFloor(f, floors, rng), next: [], done: false,
      };
      row.push(node); nodes.push(node);
    }
    byFloor.push(row);
  }
  // wire each node to 1-2 nearest nodes on the next floor: real route choices
  for (let f = 0; f < floors - 1; f++) {
    for (const node of byFloor[f]) {
      const targets = [...byFloor[f + 1]].sort((a, b) =>
        Math.abs(a.col / Math.max(1, a.cols - 1) - node.col / Math.max(1, node.cols - 1)) -
        Math.abs(b.col / Math.max(1, b.cols - 1) - node.col / Math.max(1, node.cols - 1)));
      node.next.push(targets[0].id);
      if (targets[1] && rng.next() < 0.65) node.next.push(targets[1].id);
    }
    // guarantee every next-floor node is reachable from somewhere
    for (const t of byFloor[f + 1]) {
      if (!byFloor[f].some((n) => n.next.includes(t.id))) {
        rng.pick(byFloor[f]).next.push(t.id);
      }
    }
  }
  return { nodes, byFloor, floors };
}

function typeForFloor(f, floors, rng) {
  if (f === 0) return "battle";
  if (f === floors - 1) return "boss";
  if (f === floors - 2) return "rest";
  if (f === 6) return rng.pick(["treasure", "rest", "event"]);
  const roll = rng.next();
  if (f >= 4 && roll < 0.16) return "elite";
  if (roll < 0.30) return "event";
  if (roll < 0.40) return "rest";
  if (roll < 0.50) return "shop";
  if (roll < 0.56) return "treasure";
  return "battle";
}

/** Screen position of a node: floors climb left→right toward the boss. */
export function nodePos(node, floors) {
  const x = 100 + (node.floor / (floors - 1)) * 1010;
  const spread = node.cols === 1 ? 0 : (node.col / (node.cols - 1) - 0.5) * 380;
  const y = 385 + spread + ((node.floor * 37 + node.col * 53) % 41) - 20;
  return { x, y: node.type === "boss" ? 385 : y };
}
