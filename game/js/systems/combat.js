/** combat.js — turn engine: energy, hand, Block, intents, and the Debt.
 *  Signature rule: strong contracts give Debt tokens. At the end of your
 *  turn the collector bills 2 damage per unpaid Debt (Block can absorb it).
 *  Settle cards erase Debt for bonuses — borrow big, settle smart. */
import { CARDS, cardEffects } from "../data/cards.js";
import { ENEMIES, encounterFor } from "../data/enemies.js";

export const DEBT_BILL = 2; // damage billed per unpaid Debt token

export function startCombat(run, kind, rng) {
  const keys = encounterFor(run.floor, rng, kind);
  const enemies = keys.map((key) => {
    const d = ENEMIES[key];
    const scale = 1 + Math.max(0, run.floor - 3) * 0.045;
    const hp = Math.round(rng.int(d.hp[0], d.hp[1]) * (d.boss || d.elite ? 1 : scale));
    return { key, name: d.name, glyph: d.glyph, c: d.c, gc: d.gc, boss: !!d.boss, elite: !!d.elite,
             hp, maxhp: hp, block: 0, str: 0, vuln: 0, weak: 0, moveIdx: rng.int(0, d.moves.length - 1),
             move: null };
  });
  for (const e of enemies) e.move = ENEMIES[e.key].moves[e.moveIdx];
  const combat = {
    kind, enemies, draw: rng.shuffle(run.deck.map((c) => ({ ...c }))), hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, debt: run.debtNext || 0, block: 0, str: 0, vuln: 0, weak: 0,
    turn: 1, target: 0, over: false, won: false, firstAttackUsed: false, extraEnergy: 0,
    log: kind === "boss" ? "The Ledger King opens your account." :
         kind === "elite" ? "An elite collector blocks the vault road!" : "A debtor refuses to pay!",
  };
  run.debtNext = 0;
  if (run.relics.includes("inkwell")) combat.block += 6;
  if (run.relics.includes("crown")) combat.str += 1;
  if (run.relics.includes("hourglass")) combat.energy += 1;
  drawCards(combat, 5 + (run.relics.includes("ledger") ? 1 : 0), rng);
  return combat;
}

export function drawCards(combat, n, rng) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.draw.length) {
      if (!combat.discard.length) return;
      combat.draw = rng.shuffle(combat.discard);
      combat.discard = [];
    }
    combat.hand.push(combat.draw.pop());
  }
}

const alive = (combat) => combat.enemies.filter((e) => e.hp > 0);

function damageEnemy(run, combat, enemy, raw, events) {
  if (enemy.hp <= 0) return;
  let dmg = raw + combat.str;
  if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  enemy.hp -= dmg - blocked;
  events.push({ t: "hit", who: enemy, amount: dmg - blocked, blocked });
  if (enemy.hp <= 0) events.push({ t: "kill", who: enemy });
}

function damagePlayer(run, combat, raw, events, source) {
  const blocked = Math.min(combat.block, raw);
  combat.block -= blocked;
  const taken = raw - blocked;
  run.hp -= taken;
  events.push({ t: "phit", amount: taken, blocked, source });
  if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; }
}

/** Erase up to n Debt; returns how many were actually settled. */
export function settleDebt(run, combat, n) {
  const settled = Math.min(combat.debt, n);
  combat.debt -= settled;
  if (settled && run.relics.includes("scales")) run.hp = Math.min(run.maxhp, run.hp + settled);
  return settled;
}

export function playCard(run, combat, handIdx, rng) {
  const inst = combat.hand[handIdx];
  if (!inst || combat.over) return null;
  const card = CARDS[inst.id], e = cardEffects(inst);
  if (card.cost > combat.energy) return null;
  combat.energy -= card.cost;
  combat.hand.splice(handIdx, 1);
  const events = [];
  const target = combat.enemies[combat.target]?.hp > 0 ? combat.enemies[combat.target] : alive(combat)[0];

  // settle first, so Foreclosure/Payday bonuses land on this very card
  let settled = 0;
  if (e.settle) settled = settleDebt(run, combat, e.settle);

  if (e.dmg || e.debtDmg) {
    let per = (e.dmg || 0) + (e.debtDmg ? e.debtDmg * combat.debt : 0) + settled * (e.settleDmg || 0);
    if (!combat.firstAttackUsed && run.relics.includes("fang")) per += 4;
    combat.firstAttackUsed = true;
    const hits = e.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (e.aoe) for (const en of alive(combat)) damageEnemy(run, combat, en, per, events);
      else if (target) damageEnemy(run, combat, target, per, events);
    }
  }
  if (e.block) combat.block += e.block;
  if (e.blockPerDebt) combat.block += e.blockPerDebt * combat.debt;
  if (settled && e.settleBlock) combat.block += settled * e.settleBlock;
  if (settled && e.healPerDebt) run.hp = Math.min(run.maxhp, run.hp + settled * e.healPerDebt);
  if (e.vuln && target) target.vuln += e.vuln;
  if (e.weak && target) target.weak += e.weak;
  if (e.str) combat.str += e.str;
  if (e.energy) combat.energy += e.energy;
  if (e.energyPerTurn) combat.extraEnergy += e.energyPerTurn;
  if (e.heal) run.hp = Math.min(run.maxhp, run.hp + e.heal);
  if (e.gold) { run.gold += e.gold; events.push({ t: "gold", amount: e.gold }); }
  if (e.debt) { combat.debt += e.debt; events.push({ t: "debt", amount: e.debt }); }
  if (e.draw) drawCards(combat, e.draw, rng);

  (e.exhaust ? combat.exhaust : combat.discard).push(inst);
  combat.log = `${card.name}${inst.up ? "+" : ""} signed.${settled ? ` Settled ${settled} Debt.` : ""}`;
  if (!alive(combat).length) { combat.over = true; combat.won = true; }
  if (combat.enemies[combat.target]?.hp <= 0) combat.target = Math.max(0, combat.enemies.findIndex((x) => x.hp > 0));
  return events;
}

/** End turn: collector bills your Debt, then enemies act on their intents. */
export function endTurn(run, combat, rng) {
  if (combat.over) return [];
  const events = [];
  combat.discard.push(...combat.hand);
  combat.hand = [];

  if (combat.debt > 0) {
    let bill = combat.debt * DEBT_BILL;
    if (run.relics.includes("waxseal")) bill = Math.max(0, bill - 1);
    combat.log = `The collector bills ${bill} for ${combat.debt} unpaid Debt!`;
    damagePlayer(run, combat, bill, events, "collector");
    if (combat.over) return events;
  }

  for (const enemy of alive(combat)) {
    enemy.block = 0;
    const m = enemy.move;
    if (m.k === "attack") {
      for (let h = 0; h < (m.hits || 1); h++) {
        let dmg = m.v + enemy.str;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
        damagePlayer(run, combat, Math.max(0, dmg), events, enemy.name);
        if (combat.over) return events;
      }
    } else if (m.k === "defend") enemy.block += m.v;
    else if (m.k === "buff") enemy.str += m.v;
    else if (m.k === "debuff") { combat.weak += m.v; combat.vuln += 1; }
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
    enemy.moveIdx = (enemy.moveIdx + 1) % ENEMIES[enemy.key].moves.length;
    enemy.move = ENEMIES[enemy.key].moves[enemy.moveIdx];
  }

  // new player turn
  combat.turn++;
  combat.block = 0;
  if (combat.vuln > 0) combat.vuln--;
  if (combat.weak > 0) combat.weak--;
  combat.energy = combat.maxEnergy + combat.extraEnergy;
  drawCards(combat, 5, rng);
  if (!combat.hand.length) drawCards(combat, 5, rng); // never a dead hand
  combat.log = combat.debt > 0
    ? `Turn ${combat.turn}. ${combat.debt} Debt still unpaid — settle or bleed.`
    : `Turn ${combat.turn}. Your move, collector.`;
  return events;
}

/** Pay gold mid-battle to erase one Debt token. */
export function payDebtWithGold(run, combat) {
  if (combat.debt <= 0 || run.gold < 10 || combat.over) return false;
  run.gold -= 10;
  settleDebt(run, combat, 1);
  combat.log = "Paid 10 gold. One Debt erased from the ledger.";
  return true;
}
