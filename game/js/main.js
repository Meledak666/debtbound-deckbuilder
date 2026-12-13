/** main.js — DEBTBOUND controller: run state machine (title → map → rooms →
 *  boss), input (mouse + keyboard), damage-number FX, and screen routing. */
import { STARTER_DECK, CARDS } from "./data/cards.js";
import { EVENTS } from "./data/relics.js";
import { makeRng, newSeed } from "./core/rng.js";
import { generateMap } from "./systems/map.js";
import { startCombat, playCard, endTurn, payDebtWithGold } from "./systems/combat.js";
import { draftChoices, randomCard, battleGold, unownedRelic } from "./systems/rewards.js";
import { autoPlayTurn } from "./systems/autopilot.js";
import { sfx } from "./audio/sfx.js";
import * as view from "./ui/render.js";

const app = document.getElementById("app");
const fxLayer = document.getElementById("fx");
const modal = document.getElementById("modal");
const toastEl = document.getElementById("toast");

let rng = makeRng(newSeed());
let screen = "title";
let run = null, combat = null, reward = null, shop = null, event = null, pickMode = null;

function newRun(seed) {
  rng = makeRng(seed ?? newSeed());
  const map = generateMap(rng);
  run = {
    hp: 72, maxhp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], map, current: null, floor: 0, debtNext: 0,
    openNodes: map.byFloor[0].map((n) => n.id),
    stats: { battles: 0, cardsPlayed: 0 },
  };
  combat = null;
  screen = "map";
  render();
}

function render() {
  if (screen === "title") app.innerHTML = view.titleHtml();
  else if (screen === "map") app.innerHTML = view.mapHtml(run);
  else if (screen === "combat") app.innerHTML = view.combatHtml(run, combat);
  else if (screen === "reward") app.innerHTML = view.rewardHtml(run, reward);
  else if (screen === "event") app.innerHTML = view.eventHtml(run, event);
  else if (screen === "shop") app.innerHTML = view.shopHtml(run, shop);
  else if (screen === "rest") app.innerHTML = view.restHtml(run);
  else if (screen === "treasure") app.innerHTML = view.treasureHtml(run, reward?.relic);
  else if (screen === "pick") app.innerHTML = view.pickCardHtml(run, pickMode.title, pickMode.sub, "pickcard");
  else if (screen === "victory") app.innerHTML = view.endHtml(run, true);
  else if (screen === "defeat") app.innerHTML = view.endHtml(run, false);
}

let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2600);
}

function floatText(x, y, text, cls = "") {
  const el = document.createElement("div");
  el.className = "dmgnum " + cls;
  el.textContent = text;
  el.style.left = x + "px"; el.style.top = y + "px";
  fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1050);
}
function coinBurst(x, y) {
  for (let i = 0; i < 10; i++) {
    const el = document.createElement("div");
    el.className = "coin";
    el.style.left = x + (Math.random() * 90 - 45) + "px";
    el.style.top = y + (Math.random() * 30 - 15) + "px";
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }
}

/** Turn combat events into damage numbers, shakes and sounds. */
function showEvents(events) {
  if (!events) return;
  for (const ev of events) {
    if (ev.t === "hit") {
      const i = combat.enemies.indexOf(ev.who);
      const el = document.getElementById("enemy-" + i);
      if (el) {
        el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit");
        floatText(880 + i * 240, 210, ev.amount > 0 ? "-" + ev.amount : "BLOCKED", ev.amount > 0 ? "" : "blocknum");
      }
      sfx.hit();
    } else if (ev.t === "phit") {
      const el = document.getElementById("player-fighter");
      if (el && ev.amount > 0) { el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); }
      floatText(150, 230, ev.amount > 0 ? "-" + ev.amount : "BLOCKED", ev.amount > 0 ? "" : "blocknum");
      if (ev.amount > 0) sfx.hurt(); else sfx.block();
    } else if (ev.t === "gold") { coinBurst(640, 300); floatText(620, 270, "+" + ev.amount + "◉", "goldnum"); sfx.coin(); }
    else if (ev.t === "debt") { floatText(170, 430, "§ +" + ev.amount + " DEBT"); sfx.debt(); }
  }
}

function enterNode(nodeId) {
  const node = run.map.nodes.find((n) => n.id === nodeId);
  if (!node || !run.openNodes.includes(nodeId)) return;
  run.current = nodeId;
  run.floor = node.floor;
  node.done = true;
  run.openNodes = [...node.next];
  sfx.click();
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    combat = startCombat(run, node.type, rng);
    screen = "combat";
  } else if (node.type === "event") {
    event = rng.pick(EVENTS);
    screen = "event";
  } else if (node.type === "shop") {
    shop = {
      cards: draftChoices(rng, true).map((inst) => ({
        inst, sold: false,
        price: CARDS[inst.id].rarity === "rare" ? 150 : CARDS[inst.id].rarity === "uncommon" ? 95 : 60,
      })),
      removed: false,
    };
    screen = "shop";
  } else if (node.type === "rest") screen = "rest";
  else if (node.type === "treasure") {
    const relic = unownedRelic(run, rng);
    if (relic) run.relics.push(relic);
    run.gold += 60;
    reward = { relic };
    screen = "treasure";
    sfx.coin();
  }
  render();
}

function afterRoom() {
  if (run.hp <= 0) { screen = "defeat"; sfx.lose(); }
  else screen = "map";
  render();
}

function finishCombat() {
  run.stats.battles++;
  const kind = combat.kind;
  if (kind === "boss") { screen = "victory"; sfx.win(); render(); return; }
  let gold = battleGold(rng, kind, run.floor);
  if (run.relics.includes("coinpurse")) gold += 8;
  run.gold += gold;
  if (run.relics.includes("heart")) run.hp = Math.min(run.maxhp, run.hp + 4);
  let relic = null;
  if (kind === "elite") {
    relic = unownedRelic(run, rng);
    if (relic) run.relics.push(relic);
  }
  reward = { gold, relic, choices: draftChoices(rng, kind === "elite") };
  screen = "reward";
  sfx.win();
  render();
}

function applyEventFx(fx) {
  const notes = [];
  if (fx.gold) {
    if (fx.gold < 0 && run.gold < -fx.gold) { toast("Not enough gold!"); return false; }
    run.gold += fx.gold; notes.push(`${fx.gold > 0 ? "+" : ""}${fx.gold} gold`);
  }
  if (fx.heal) { run.hp = Math.min(run.maxhp, run.hp + fx.heal); notes.push(`healed ${fx.heal}`); }
  if (fx.maxhp) { run.maxhp += fx.maxhp; notes.push(`+${fx.maxhp} max HP`); }
  if (fx.hp) { run.hp += fx.hp; notes.push(`${fx.hp} HP`); }
  if (fx.debtNext) { run.debtNext += fx.debtNext; notes.push(`${fx.debtNext} Debt next battle`); }
  if (fx.card) { const c = randomCard(rng); run.deck.push(c); notes.push(`gained ${CARDS[c.id].name}`); }
  if (fx.rareCard) { const c = randomCard(rng, "rare"); run.deck.push(c); notes.push(`gained ${CARDS[c.id].name}`); }
  if (fx.relic) {
    const r = unownedRelic(run, rng);
    if (r) { run.relics.push(r); notes.push("gained a relic"); } else { run.gold += 60; notes.push("+60 gold"); }
  }
  if (fx.upgrade) {
    const plain = run.deck.filter((c) => !c.up);
    if (plain.length) { const c = rng.pick(plain); c.up = true; notes.push(`upgraded ${CARDS[c.id].name}+`); }
  }
  if (fx.gamble) {
    if (run.gold < fx.gamble) { toast("Not enough gold to bet!"); return false; }
    if (rng.next() < 0.5) { run.gold += 60; notes.push("the dice love you: +60 gold"); sfx.coin(); }
    else { run.gold -= fx.gamble; notes.push(`lost ${fx.gamble} gold`); }
  }
  if (notes.length) toast(notes.join(" · "));
  if (fx.remove) {
    pickMode = { kind: "remove", title: "BURN A CONTRACT", sub: "Choose a card to remove from your deck forever.", back: "map" };
    screen = "pick"; render(); return true;
  }
  afterRoom();
  return true;
}

const shopPrice = (p) => Math.round(p * (run.relics.includes("vaultkey") ? 0.75 : 1));

const actions = {
  start: () => { sfx.click(); newRun(); },
  node: (arg) => enterNode(arg),
  target: (arg) => { if (screen === "combat") { combat.target = Number(arg); sfx.click(); render(); } },
  play: (arg) => {
    if (screen !== "combat" || combat.over) return;
    const inst = combat.hand[Number(arg)];
    if (!inst) return;
    if (CARDS[inst.id].cost > combat.energy) { toast("Not enough Energy!"); return; }
    sfx.card();
    const events = playCard(run, combat, Number(arg), rng);
    run.stats.cardsPlayed++;
    render(); showEvents(events);
    if (combat.over) setTimeout(() => combat.won ? finishCombat() : afterRoom(), 750);
  },
  endturn: () => {
    if (screen !== "combat" || combat.over) return;
    const events = endTurn(run, combat, rng);
    render(); showEvents(events);
    if (combat.over && !combat.won) setTimeout(afterRoom, 850);
  },
  paydebt: () => { if (payDebtWithGold(run, combat)) { sfx.settle(); render(); } },
  draft: (arg) => {
    const inst = reward.choices[Number(arg)];
    run.deck.push(inst);
    toast(`${CARDS[inst.id].name} added to your deck`);
    sfx.card();
    afterRoom();
  },
  skipdraft: () => afterRoom(),
  event: (arg) => applyEventFx(event.choices[Number(arg)].fx),
  buy: (arg) => {
    const item = shop.cards[Number(arg)];
    const price = shopPrice(item.price);
    if (item.sold || run.gold < price) { toast("Not enough gold!"); return; }
    run.gold -= price; item.sold = true;
    run.deck.push(item.inst);
    toast(`${CARDS[item.inst.id].name} added to your deck`);
    sfx.coin(); render();
  },
  shopremove: () => {
    if (run.gold < shopPrice(75) || shop.removed) return;
    run.gold -= shopPrice(75); shop.removed = true;
    pickMode = { kind: "remove", title: "BURN A CONTRACT", sub: "Choose a card to remove from your deck forever.", back: "shop" };
    screen = "pick"; render();
  },
  shopheal: () => {
    if (run.gold < shopPrice(50)) return;
    run.gold -= shopPrice(50);
    run.hp = Math.min(run.maxhp, run.hp + 25);
    sfx.settle(); render();
  },
  leave: () => afterRoom(),
  restheal: () => {
    run.hp = Math.min(run.maxhp, run.hp + Math.round(run.maxhp * 0.3));
    toast("Rested. The ledger feels lighter.");
    sfx.settle(); afterRoom();
  },
  restupgrade: () => {
    pickMode = { kind: "upgrade", title: "REWRITE A CONTRACT", sub: "Choose a card to upgrade permanently.", back: "map" };
    screen = "pick"; render();
  },
  pickcard: (arg) => {
    const inst = run.deck[Number(arg)];
    if (!inst) return;
    if (pickMode.kind === "remove") {
      run.deck.splice(Number(arg), 1);
      toast(`${CARDS[inst.id].name} burned. Gone forever.`);
    } else {
      if (inst.up) { toast("Already upgraded!"); return; }
      inst.up = true;
      toast(`${CARDS[inst.id].name}+ rewritten in gold ink.`);
    }
    sfx.settle();
    screen = pickMode.back === "shop" ? "shop" : "map";
    if (run.hp <= 0) screen = "defeat";
    render();
  },
  cancelpick: () => { screen = pickMode.back === "shop" ? "shop" : "map"; render(); },
  deck: () => { if (run) { modal.innerHTML = view.deckModalHtml(run); modal.classList.remove("hidden"); } },
  closedeck: () => modal.classList.add("hidden"),
};

document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-action]");
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el.dataset.arg);
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") { modal.classList.add("hidden"); return; }
  if (!modal.classList.contains("hidden")) return;
  const k = ev.key.toLowerCase();
  if (screen === "title" && (k === "enter" || k === " ")) { actions.start(); return; }
  if (k === "d") { actions.deck(); return; }
  if (screen !== "combat" || combat.over) return;
  if (k === "e" || k === "enter") actions.endturn();
  else if (/^[1-9]$/.test(k)) actions.play(String(Number(k) - 1));
});

/** Fit the 1280×720 stage into any desktop window, letterboxed. */
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  document.getElementById("stage").style.transform = `scale(${scale})`;
  document.getElementById("stage").style.marginTop = Math.max(0, (innerHeight - 720 * scale) / 2) + "px";
}
addEventListener("resize", fitStage);
fitStage();
render();

/** Honest staging/simulation handle: drives the real rules, fakes nothing. */
window.__debtbound = {
  state: () => ({ screen, run, combat }),
  start: (seed) => newRun(seed),
  enterNode,
  autoTurn: () => { if (screen === "combat") { autoPlayTurn(run, combat, rng); render(); } },
  finishIfOver: () => { if (combat?.over) combat.won ? finishCombat() : afterRoom(); },
};
