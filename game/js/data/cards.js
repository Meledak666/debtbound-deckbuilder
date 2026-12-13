/** cards.js — the contract catalogue: every card in DEBTBOUND, data-driven.
 *  Effect fields are resolved by systems/combat.js resolveCardEffects().
 *  debt: take Debt tokens now, the collector bills you each enemy turn.
 *  settle: erase that many Debt; settleDmg/settleBlock pay per token erased. */
export const CARDS = {
  // ---- starter contracts ----
  strike:      { name:"Signed Strike", cost:1, type:"Attack", rarity:"starter", glyph:"✒", c:["#5a3d7a","#241735"],
                 e:{ dmg:6 }, up:{ dmg:9 } },
  guard:       { name:"Collateral Guard", cost:1, type:"Skill", rarity:"starter", glyph:"⛨", c:["#1d5f6e","#0d2a33"],
                 e:{ block:5 }, up:{ block:8 } },
  settle:      { name:"Settle Accounts", cost:1, type:"Skill", rarity:"starter", glyph:"⚖", c:["#7a5a1e","#3a2c0c"],
                 e:{ settle:2, settleBlock:4 }, up:{ settle:3, settleBlock:5 } },
  loan:        { name:"Quick Loan", cost:0, type:"Skill", rarity:"starter", glyph:"◉", c:["#8c2b33","#3d1420"],
                 e:{ energy:1, debt:1 }, up:{ energy:2, debt:1 } },

  // ---- common contracts ----
  heavy:       { name:"Heavy Clause", cost:2, type:"Attack", rarity:"common", glyph:"§", c:["#5a3d7a","#241735"],
                 e:{ dmg:14 }, up:{ dmg:18 } },
  twin:        { name:"Twin Signatures", cost:1, type:"Attack", rarity:"common", glyph:"✎", c:["#5a3d7a","#241735"],
                 e:{ dmg:4, hits:2 }, up:{ dmg:5, hits:2 } },
  audit:       { name:"Surprise Audit", cost:1, type:"Attack", rarity:"common", glyph:"⌕", c:["#4a2c6d","#1d122e"],
                 e:{ dmg:5, vuln:2 }, up:{ dmg:7, vuln:3 } },
  fineprint:   { name:"Fine Print", cost:1, type:"Skill", rarity:"common", glyph:"☰", c:["#1d5f6e","#0d2a33"],
                 e:{ block:4, draw:1 }, up:{ block:6, draw:1 } },
  intimidate:  { name:"Intimidate", cost:1, type:"Skill", rarity:"common", glyph:"♞", c:["#4a2c6d","#1d122e"],
                 e:{ weak:2 }, up:{ weak:3 } },
  pawn:        { name:"Pawn the Watch", cost:0, type:"Skill", rarity:"common", glyph:"◷", c:["#7a5a1e","#3a2c0c"],
                 e:{ gold:14, exhaust:true }, up:{ gold:22, exhaust:true } },
  shakedown:   { name:"Shakedown", cost:1, type:"Attack", rarity:"common", glyph:"✊", c:["#6d2430","#2a0f16"],
                 e:{ dmg:7, gold:6 }, up:{ dmg:9, gold:9 } },
  escrow:      { name:"Escrow Shield", cost:2, type:"Skill", rarity:"common", glyph:"⬢", c:["#1d5f6e","#0d2a33"],
                 e:{ block:11 }, up:{ block:15 } },
  bloodpact:   { name:"Blood Pact", cost:1, type:"Attack", rarity:"common", glyph:"†", c:["#8c2b33","#3d1420"],
                 e:{ dmg:11, debt:1 }, up:{ dmg:15, debt:1 } },
  overtime:    { name:"Overtime", cost:0, type:"Skill", rarity:"common", glyph:"☾", c:["#4a2c6d","#1d122e"],
                 e:{ draw:2, debt:1 }, up:{ draw:3, debt:1 } },
  receipt:     { name:"Keep the Receipt", cost:1, type:"Skill", rarity:"common", glyph:"▤", c:["#7a5a1e","#3a2c0c"],
                 e:{ settle:1, draw:1 }, up:{ settle:2, draw:1 } },

  // ---- uncommon contracts ----
  foreclose:   { name:"Foreclosure", cost:2, type:"Attack", rarity:"uncommon", glyph:"⌂", c:["#6d2430","#2a0f16"],
                 e:{ dmg:10, settle:2, settleDmg:5 }, up:{ dmg:13, settle:3, settleDmg:6 } },
  compound:    { name:"Compound Interest", cost:1, type:"Power", rarity:"uncommon", glyph:"%", c:["#8c2b33","#3d1420"],
                 e:{ debtDmg:3, exhaust:true }, up:{ debtDmg:4, exhaust:true } },
  leverage:    { name:"Leverage", cost:1, type:"Skill", rarity:"uncommon", glyph:"⚖", c:["#7a5a1e","#3a2c0c"],
                 e:{ blockPerDebt:3, block:3 }, up:{ blockPerDebt:4, block:5 } },
  margin:      { name:"Margin Call", cost:2, type:"Attack", rarity:"uncommon", glyph:"↯", c:["#8c2b33","#3d1420"],
                 e:{ dmg:17, debt:2 }, up:{ dmg:22, debt:2 } },
  syndicate:   { name:"Syndicate Muscle", cost:2, type:"Attack", rarity:"uncommon", glyph:"♜", c:["#5a3d7a","#241735"],
                 e:{ dmg:6, hits:3 }, up:{ dmg:7, hits:3 } },
  restructure: { name:"Restructure", cost:1, type:"Skill", rarity:"uncommon", glyph:"♻", c:["#1d5f6e","#0d2a33"],
                 e:{ settle:99, healPerDebt:2 }, up:{ settle:99, healPerDebt:3 } },
  vault:       { name:"Vault Door", cost:2, type:"Skill", rarity:"uncommon", glyph:"⬣", c:["#1d5f6e","#0d2a33"],
                 e:{ block:8, str:1 }, up:{ block:11, str:1 } },
  enforcer:    { name:"Hire Enforcer", cost:1, type:"Power", rarity:"uncommon", glyph:"♟", c:["#4a2c6d","#1d122e"],
                 e:{ str:2, exhaust:true }, up:{ str:3, exhaust:true } },
  sweep:       { name:"Clear the Room", cost:2, type:"Attack", rarity:"uncommon", glyph:"✦", c:["#5a3d7a","#241735"],
                 e:{ dmg:8, aoe:true }, up:{ dmg:11, aoe:true } },
  bankruptcy:  { name:"Declare Bankruptcy", cost:0, type:"Skill", rarity:"uncommon", glyph:"✂", c:["#7a5a1e","#3a2c0c"],
                 e:{ settle:99, exhaust:true, note:"Erase ALL Debt." }, up:{ settle:99, draw:1, exhaust:true, note:"Erase ALL Debt." } },
  bribe:       { name:"Bribe the Clerk", cost:1, type:"Skill", rarity:"uncommon", glyph:"✉", c:["#7a5a1e","#3a2c0c"],
                 e:{ weak:1, vuln:1, draw:1 }, up:{ weak:2, vuln:2, draw:1 } },
  payday:      { name:"Payday", cost:1, type:"Attack", rarity:"uncommon", glyph:"☀", c:["#7a5a1e","#3a2c0c"],
                 e:{ dmg:6, settle:1, settleDmg:6 }, up:{ dmg:8, settle:2, settleDmg:6 } },

  // ---- rare contracts ----
  hostile:     { name:"Hostile Takeover", cost:3, type:"Attack", rarity:"rare", glyph:"♛", c:["#8c2b33","#3d1420"],
                 e:{ dmg:26, debt:2 }, up:{ dmg:34, debt:2 } },
  golden:      { name:"Golden Parachute", cost:2, type:"Skill", rarity:"rare", glyph:"☂", c:["#a87c1e","#4a3608"],
                 e:{ block:14, heal:6, exhaust:true }, up:{ block:18, heal:9, exhaust:true } },
  reckoning:   { name:"Day of Reckoning", cost:2, type:"Attack", rarity:"rare", glyph:"☠", c:["#6d2430","#2a0f16"],
                 e:{ dmg:8, aoe:true, debt:1 }, up:{ dmg:11, aoe:true, debt:1 } },
  amnesty:     { name:"Total Amnesty", cost:1, type:"Skill", rarity:"rare", glyph:"✿", c:["#1d6e5e","#0d332a"],
                 e:{ settle:99, settleBlock:3, exhaust:true }, up:{ settle:99, settleBlock:4, draw:1, exhaust:true } },
  empire:      { name:"Build an Empire", cost:2, type:"Power", rarity:"rare", glyph:"♜", c:["#a87c1e","#4a3608"],
                 e:{ str:2, energyPerTurn:1, exhaust:true }, up:{ str:3, energyPerTurn:1, exhaust:true } },
  jackpot:     { name:"Jackpot Clause", cost:1, type:"Attack", rarity:"rare", glyph:"★", c:["#a87c1e","#4a3608"],
                 e:{ dmg:5, hits:2, gold:18 }, up:{ dmg:6, hits:2, gold:26 } },
};

export const STARTER_DECK = ["strike","strike","strike","strike","guard","guard","guard","guard","settle","loan"];

/** Effects of a card instance ({id, up}) with upgrade overrides merged in. */
export function cardEffects(inst) {
  const base = CARDS[inst.id];
  return inst.up && base.up ? { ...base.e, ...base.up } : base.e;
}
export function cardName(inst) {
  return CARDS[inst.id].name + (inst.up ? "+" : "");
}

/** Human-readable contract text, numbers highlighted for a 2-second read. */
export function cardText(inst) {
  const e = cardEffects(inst), parts = [];
  if (e.dmg) parts.push(`Deal <span class="dmg">${e.dmg}${e.hits > 1 ? "×" + e.hits : ""}</span> damage${e.aoe ? " to ALL" : ""}.`);
  if (e.debtDmg) parts.push(`Deal <span class="dmg">${e.debtDmg}</span> damage per <span class="dbt">Debt</span> you hold.`);
  if (e.block) parts.push(`Gain <span class="blk">${e.block} Block</span>.`);
  if (e.blockPerDebt) parts.push(`Gain <span class="blk">${e.blockPerDebt} Block</span> per <span class="dbt">Debt</span>.`);
  if (e.settle && e.settle < 90) parts.push(`<span class="stl">Settle ${e.settle} Debt</span>${e.settleDmg ? `, deal <span class="dmg">+${e.settleDmg}</span> each` : ""}${e.settleBlock ? `, gain <span class="blk">+${e.settleBlock} Block</span> each` : ""}.`);
  if (e.settle >= 90 && !e.note) parts.push(`<span class="stl">Settle ALL Debt</span>${e.settleBlock ? `, gain <span class="blk">+${e.settleBlock} Block</span> each` : ""}${e.healPerDebt ? `, heal <b>${e.healPerDebt}</b> each` : ""}.`);
  if (e.note) parts.push(e.note);
  if (e.vuln) parts.push(`Apply <b>${e.vuln} Vulnerable</b>.`);
  if (e.weak) parts.push(`Apply <b>${e.weak} Weak</b>.`);
  if (e.str) parts.push(`Gain <b>${e.str} Strength</b>.`);
  if (e.energy) parts.push(`Gain <b>${e.energy} Energy</b>.`);
  if (e.energyPerTurn) parts.push(`Gain <b>${e.energyPerTurn} Energy</b> each turn.`);
  if (e.draw) parts.push(`Draw <b>${e.draw}</b>.`);
  if (e.heal) parts.push(`Heal <b>${e.heal}</b>.`);
  if (e.gold) parts.push(`Gain <b>${e.gold} gold</b>.`);
  if (e.debt) parts.push(`Take <span class="dbt">${e.debt} Debt</span>.`);
  if (e.exhaust) parts.push(`<i>Exhaust.</i>`);
  return parts.join(" ");
}

/** Pool of draftable card ids by rarity (starters never drafted). */
export function draftPool() {
  const pool = { common: [], uncommon: [], rare: [] };
  for (const [id, c] of Object.entries(CARDS)) if (pool[c.rarity]) pool[c.rarity].push(id);
  return pool;
}
