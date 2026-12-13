/** autopilot.js — a greedy collector AI. It plays by the exact same rules
 *  as a human (playCard/endTurn) and exists for balance simulation and
 *  honest screenshot staging: no state is faked, only decisions automated. */
import { CARDS, cardEffects } from "../data/cards.js";
import { playCard, endTurn } from "./combat.js";

/** Incoming damage from all enemy intents this turn. */
export function incomingDamage(combat) {
  return combat.enemies.filter((e) => e.hp > 0 && e.move.k === "attack")
    .reduce((sum, e) => sum + (e.move.v + e.str) * (e.move.hits || 1), 0);
}

function cardScore(run, combat, inst) {
  const e = cardEffects(inst);
  const incoming = incomingDamage(combat);
  let s = 0;
  if (e.energy || e.draw) s += 6 + (e.draw || 0) * 3;            // fuel first
  if (e.settle) s += Math.min(combat.debt, e.settle) * 7;         // stop the bleeding
  if (e.dmg) s += e.dmg * (e.hits || 1) * (e.aoe ? 1.6 : 1);
  if (e.debtDmg) s += e.debtDmg * combat.debt;
  if (e.block) s += Math.min(e.block, Math.max(0, incoming - combat.block)) * 1.15;
  if (e.blockPerDebt) s += e.blockPerDebt * combat.debt * 0.8;
  if (e.vuln || e.weak) s += 5;
  if (e.str) s += 7;
  if (e.heal) s += Math.min(e.heal, run.maxhp - run.hp);
  if (e.gold) s += e.gold * 0.25;
  if (e.debt) s -= e.debt * (combat.debt >= 3 ? 9 : 4);           // borrow, but not blindly
  return s - CARDS[inst.id].cost * 0.5;
}

/** Play one full greedy turn; returns true while the battle continues. */
export function autoPlayTurn(run, combat, rng) {
  let guard = 0;
  while (!combat.over && guard++ < 24) {
    // aim at the weakest living enemy to secure kills
    let best = -1, bestHp = Infinity;
    combat.enemies.forEach((e, i) => { if (e.hp > 0 && e.hp < bestHp) { bestHp = e.hp; best = i; } });
    if (best >= 0) combat.target = best;
    let pick = -1, pickScore = 1.5;
    combat.hand.forEach((inst, i) => {
      if (CARDS[inst.id].cost > combat.energy) return;
      const s = cardScore(run, combat, inst);
      if (s > pickScore) { pickScore = s; pick = i; }
    });
    if (pick < 0) break;
    playCard(run, combat, pick, rng);
  }
  if (!combat.over) endTurn(run, combat, rng);
  return !combat.over;
}

/** Fight a whole battle greedily; used by the balance simulator. */
export function autoPlayBattle(run, combat, rng, maxTurns = 60) {
  let turns = 0;
  while (!combat.over && turns++ < maxTurns) autoPlayTurn(run, combat, rng);
  return { won: combat.won, turns, hpLeft: run.hp };
}
