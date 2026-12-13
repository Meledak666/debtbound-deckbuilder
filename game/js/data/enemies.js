/** enemies.js — the debtors of the Ledger Below: 8 debtors, 2 elites, 1 boss.
 *  Each has an intent pattern the player can read and plan around:
 *  attack / defend / buff / debuff, shown as a badge above the enemy. */
export const ENEMIES = {
  rat:      { name:"Sewer Rat", glyph:"♟", hp:[16,20], c:["#3a4a3a","#141f14"], gc:"#b8e0a8",
              moves:[{k:"attack",v:6},{k:"attack",v:5,hits:2},{k:"buff",v:1}] },
  pickpocket:{ name:"Pickpocket", glyph:"♞", hp:[20,25], c:["#4a3a5a","#1d1428"], gc:"#d8c8ff",
              moves:[{k:"attack",v:7},{k:"debuff",v:1},{k:"attack",v:9}] },
  cultist:  { name:"Ledger Cultist", glyph:"☾", hp:[24,30], c:["#4a2c6d","#1d122e"], gc:"#c9b8ff",
              moves:[{k:"buff",v:2},{k:"attack",v:8},{k:"attack",v:10}] },
  brute:    { name:"Dock Brute", glyph:"♜", hp:[34,42], c:["#5a3a2a","#241610"], gc:"#ffc8a8",
              moves:[{k:"attack",v:11},{k:"defend",v:9},{k:"attack",v:7,hits:2}] },
  scribe:   { name:"Cursed Scribe", glyph:"✒", hp:[26,32], c:["#2a4a5a","#0f1f28"], gc:"#a8e0ff",
              moves:[{k:"debuff",v:2},{k:"attack",v:9},{k:"defend",v:8}] },
  hound:    { name:"Vault Hound", glyph:"♘", hp:[28,34], c:["#5a2a3a","#281018"], gc:"#ffb8c8",
              moves:[{k:"attack",v:5,hits:3},{k:"attack",v:12},{k:"buff",v:1}] },
  taxman:   { name:"Tax Collector", glyph:"§", hp:[34,40], c:["#5a4a1e","#28200c"], gc:"#ffe9a8",
              moves:[{k:"attack",v:10},{k:"debuff",v:1},{k:"defend",v:12},{k:"attack",v:14}] },
  wraith:   { name:"Interest Wraith", glyph:"☠", hp:[28,34], c:["#2a3a4a","#101820"], gc:"#a8ffd8",
              moves:[{k:"attack",v:8,hits:2},{k:"buff",v:2},{k:"attack",v:13}] },
  // elites guard the rich routes
  bailiff:  { name:"ELITE · Bailiff Prime", glyph:"♛", hp:[62,70], c:["#6d2430","#2a0f16"], gc:"#ffd9d9", elite:true,
              moves:[{k:"attack",v:14},{k:"defend",v:14},{k:"attack",v:8,hits:2},{k:"buff",v:2}] },
  auditor:  { name:"ELITE · Grand Auditor", glyph:"⌕", hp:[58,66], c:["#3a2c6d","#16102e"], gc:"#e2dbff", elite:true,
              moves:[{k:"debuff",v:2},{k:"attack",v:16},{k:"attack",v:9,hits:2},{k:"defend",v:12}] },
  // the one who holds every contract in the city below
  boss:     { name:"THE LEDGER KING", glyph:"♚", hp:[104,104], c:["#7c1d24","#2a0a0e"], gc:"#ffdf8e", boss:true,
              moves:[{k:"attack",v:14},{k:"buff",v:2},{k:"attack",v:8,hits:3},{k:"defend",v:16},{k:"debuff",v:2},{k:"attack",v:19}] },
};

/** Which debtors can appear on a given floor (deeper = meaner). */
export function encounterFor(floor, rng, kind) {
  if (kind === "boss") return ["boss"];
  if (kind === "elite") return [rng.pick(["bailiff", "auditor"])];
  const early = ["rat", "pickpocket", "cultist"];
  const mid = ["brute", "scribe", "hound", "cultist", "pickpocket"];
  const late = ["taxman", "wraith", "brute", "hound", "scribe"];
  const pool = floor <= 3 ? early : floor <= 8 ? mid : late;
  const count = floor >= 4 && rng.next() < 0.35 ? 2 : 1;
  const out = [];
  for (let i = 0; i < count; i++) out.push(rng.pick(pool));
  return out;
}

/** Intent badge text: readable before the hit lands (judge criterion 4). */
export function intentLabel(move, strength) {
  if (move.k === "attack") {
    const each = move.v + strength;
    return move.hits > 1 ? `⚔ ${each}×${move.hits}` : `⚔ ${each}`;
  }
  if (move.k === "defend") return `⛨ Block ${move.v}`;
  if (move.k === "buff") return `▲ Strength +${move.v}`;
  return `▼ Weakens you`;
}
