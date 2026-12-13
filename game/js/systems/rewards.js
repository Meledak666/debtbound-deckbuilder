/** rewards.js — draft 1 of 3 contracts, gold, and relics after a win. */
import { draftPool } from "../data/cards.js";
import { RELICS } from "../data/relics.js";

const POOL = draftPool();

export function rollRarity(rng, eliteBonus = false) {
  const r = rng.next();
  const rareAt = eliteBonus ? 0.80 : 0.92;
  const uncommonAt = eliteBonus ? 0.45 : 0.62;
  return r >= rareAt ? "rare" : r >= uncommonAt ? "uncommon" : "common";
}

/** Three distinct contract offers for the reward draft. */
export function draftChoices(rng, eliteBonus = false) {
  const out = [];
  let guard = 0;
  while (out.length < 3 && guard++ < 60) {
    const id = rng.pick(POOL[rollRarity(rng, eliteBonus)]);
    if (!out.includes(id)) out.push(id);
  }
  return out.map((id) => ({ id, up: false }));
}

export function randomCard(rng, rarity) {
  return { id: rng.pick(POOL[rarity || rollRarity(rng)]), up: false };
}

export function battleGold(rng, kind, floor) {
  if (kind === "boss") return 150;
  if (kind === "elite") return rng.int(55, 80);
  return rng.int(18, 30) + floor * 2;
}

/** A relic the player does not own yet, or null when the vault is empty. */
export function unownedRelic(run, rng) {
  const left = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return left.length ? rng.pick(left) : null;
}
