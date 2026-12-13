/** render.js — every screen as HTML: title, branching map, combat arena
 *  with hand/energy/Debt orbs, reward draft, event, shop, rest, endings.
 *  main.js binds clicks through data-action attributes. */
import { CARDS, cardName, cardText } from "../data/cards.js";
import { intentLabel } from "../data/enemies.js";
import { RELICS } from "../data/relics.js";
import { NODE_META, nodePos } from "../systems/map.js";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardHtml(inst, opts = {}) {
  const c = CARDS[inst.id];
  const cls = ["card", c.rarity === "rare" ? "rare" : "", inst.up ? "upgraded" : "",
               opts.unplayable ? "unplayable" : ""].join(" ");
  return `<div class="${cls}" ${opts.action ? `data-action="${opts.action}" data-arg="${opts.arg ?? ""}"` : ""}
    title="${esc(cardName(inst))}">
    <div class="cost">${c.cost}</div>
    <div class="cname">${esc(cardName(inst))}</div>
    <div class="ctype">${c.type.toUpperCase()} · ${c.rarity.toUpperCase()} CONTRACT</div>
    <div class="cart" style="--ac1:${c.c[0]};--ac2:${c.c[1]}">${c.glyph}</div>
    <div class="ctext">${cardText(inst)}</div>
    ${opts.key ? `<div class="key">[${opts.key}]</div>` : ""}
    <div class="seal">§</div>
  </div>`;
}

export function topbarHtml(run) {
  const relics = run.relics.map((id) =>
    `<div class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].glyph}</div>`).join("");
  return `<div class="topbar">
    <div class="logo">DEBTBOUND<small>THE LEDGER BELOW</small></div>
    <div class="stat"><span class="ic">♥</span>${run.hp}/${run.maxhp}
      <span class="hpbar"><i style="width:${Math.max(0, run.hp / run.maxhp * 100)}%"></i></span></div>
    <div class="stat" style="color:var(--gold2)"><span class="ic">◉</span>${run.gold} gold</div>
    <div class="stat">Floor ${Math.max(1, run.floor + 1)}/13</div>
    <div class="spacer"></div>
    <div class="relics">${relics}</div>
    <button class="deckbtn" data-action="deck">▤ Deck (${run.deck.length})</button>
  </div>`;
}

export function titleHtml() {
  return `<div class="title-wrap">
    <div class="title-seal">§</div>
    <h1 class="game-title">DEBTBOUND</h1>
    <div class="subtitle">— THE LEDGER BELOW —</div>
    <p class="tagline">You are the debt collector of the city beneath the city. Every card is a
      <b>contract</b>: the strongest ones pay now and bill you later in
      <span class="debtword">Debt</span>. Borrow big. <b>Settle smart.</b> Kill the Ledger King.</p>
    <button class="bigbtn" data-action="start">▶ &nbsp;OPEN THE LEDGER</button>
    <div class="howto">
      <div><b>⚔ Fight with contracts</b>3 Energy, 5 cards a turn. Read enemy intents, Block the hits that matter.</div>
      <div><b>§ Debt is a weapon</b>Powerful cards add Debt. Each unpaid token bills 2 damage every turn.</div>
      <div><b>♚ One act, many roads</b>13 floors of battles, elites, shops and shrines. Every run drafts a new deck.</div>
    </div>
    <div class="keys">MOUSE + KEYS 1–9 PLAY CARDS · E END TURN · D VIEW DECK</div>
  </div>`;
}

export function mapHtml(run) {
  const { nodes, floors } = run.map;
  const open = new Set(run.openNodes);
  let lines = "";
  for (const n of nodes) for (const t of n.next) {
    const target = nodes.find((x) => x.id === t);
    const a = nodePos(n, floors), b = nodePos(target, floors);
    const hot = open.has(t) && (run.current === n.id || run.current === null);
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      stroke="${hot ? "#e8b64c" : "#4a3566"}" stroke-width="${hot ? 4 : 2.5}"
      stroke-dasharray="${hot ? "" : "7 6"}" opacity="${hot ? 0.95 : 0.6}"/>`;
  }
  const nodeEls = nodes.map((n) => {
    const p = nodePos(n, floors), meta = NODE_META[n.type];
    const cls = ["mapnode", n.type === "boss" ? "boss" : "", n.done ? "done" : "",
                 run.current === n.id ? "here" : "", open.has(n.id) ? "open" : ""].join(" ");
    return `<div class="${cls}" style="left:${p.x}px;top:${p.y}px"
      ${open.has(n.id) ? `data-action="node" data-arg="${n.id}"` : ""} title="${meta.label}">
      ${n.done ? "✓" : meta.glyph}<span class="nlabel">${meta.label}</span></div>`;
  }).join("");
  return `${topbarHtml(run)}
    <div class="screen-head"><h2>THE ROAD BELOW</h2>
      <p>Choose your next room — gold roads are open. The Ledger King waits at the end.</p></div>
    <svg id="mapsvg" viewBox="0 0 1280 720">${lines}</svg>${nodeEls}
    <div class="map-legend"><b>⚔</b> Battle &nbsp;<b>♛</b> Elite = relic &nbsp;<b>?</b> Event<br>
      <b>♨</b> Rest / upgrade &nbsp;<b>◉</b> Shop &nbsp;<b>⬢</b> Treasure</div>`;
}

function badgesHtml(f, isPlayer) {
  const b = [];
  if (f.block > 0) b.push(`<span class="badge block">⛨ Block ${f.block}</span>`);
  if (f.str > 0) b.push(`<span class="badge str">▲ Strength ${f.str}</span>`);
  if (f.vuln > 0) b.push(`<span class="badge vuln">Vulnerable ${f.vuln}</span>`);
  if (f.weak > 0) b.push(`<span class="badge weak">Weak ${f.weak}</span>`);
  if (isPlayer && !b.length) b.push(`<span class="badge block" style="opacity:.55">⛨ Block 0</span>`);
  return `<div class="badges">${b.join("")}</div>`;
}

export function combatHtml(run, combat) {
  const player = { block: combat.block, str: combat.str, vuln: combat.vuln, weak: combat.weak };
  const enemies = combat.enemies.map((e, i) => `
    <div class="fighter ${e.boss ? "boss" : ""} ${e.hp <= 0 ? "dead" : "targetable"} ${combat.target === i && e.hp > 0 ? "targeted" : ""}"
         id="enemy-${i}" data-action="target" data-arg="${i}">
      ${e.hp > 0 ? `<div class="intent ${e.move.k}">${intentLabel(e.move, e.str)}</div>` : ""}
      <div class="body" style="--c1:${e.c[0]};--c2:${e.c[1]};--gc:${e.gc}"><span class="glyph">${e.glyph}</span></div>
      <div class="fname">${esc(e.name)}</div>
      <div class="fhp"><div class="hpbar"><i style="width:${Math.max(0, e.hp / e.maxhp * 100)}%"></i></div>
        <span>♥ ${Math.max(0, e.hp)}/${e.maxhp}</span></div>
      ${badgesHtml(e)}
    </div>`).join("");
  const hand = combat.hand.map((inst, i) => cardHtml(inst, {
    action: "play", arg: i, key: i + 1, unplayable: CARDS[inst.id].cost > combat.energy,
  })).join("");
  return `${topbarHtml(run)}
    <div class="turnbanner"><div class="t">TURN ${combat.turn} · ${combat.kind.toUpperCase()} · FLOOR ${run.floor + 1}</div>
      ${combat.debt > 0 ? `<div class="collect">§ Collector bills ${combat.debt * 2} damage for ${combat.debt} unpaid Debt at end of turn</div>` : ""}</div>
    <div class="arena">
      <div class="player-side"><div class="fighter" id="player-fighter">
        <div class="body" style="--c1:#6d2430;--c2:#24101a;--gc:#ffdf8e"><span class="glyph">♞</span></div>
        <div class="fname">YOU · THE COLLECTOR</div>
        <div class="fhp"><div class="hpbar"><i style="width:${Math.max(0, run.hp / run.maxhp * 100)}%"></i></div>
          <span>♥ ${run.hp}/${run.maxhp}</span></div>
        ${badgesHtml(player, true)}
      </div></div>
      <div class="enemy-row">${enemies}</div>
    </div>
    <div class="logline">${esc(combat.log)}</div>
    <div class="handbar">
      <div class="orb energy"><span class="big">${combat.energy}</span><span class="lab">ENERGY</span></div>
      <div class="orb debt ${combat.debt === 0 ? "zero" : ""}"><span class="big">§${combat.debt}</span><span class="lab">DEBT</span></div>
      <button class="paydebt" data-action="paydebt" ${combat.debt === 0 || run.gold < 10 ? "disabled" : ""}>Pay 10◉ · erase 1 Debt</button>
      <div class="hand">${hand}</div>
      <button class="endturn" data-action="endturn">END TURN ⏎</button>
      <div class="pile draw"><span class="big">${combat.draw.length}</span><span class="lab">DRAW DECK</span></div>
      <div class="pile discard"><span class="big">${combat.discard.length}</span><span class="lab">DISCARD</span></div>
      <div class="pile exhaust"><span class="big">${combat.exhaust.length}</span><span class="lab">EXHAUST</span></div>
    </div>`;
}

export function rewardHtml(run, reward) {
  return `${topbarHtml(run)}<div class="panel">
    <h2>DEBT COLLECTED!</h2>
    <div class="goldline">+${reward.gold} gold${reward.relic ? ` &nbsp;·&nbsp; Relic: ${RELICS[reward.relic].glyph} ${esc(RELICS[reward.relic].name)}` : ""}</div>
    <p class="sub">Draft <b>one contract</b> into your deck — or skip to keep it lean.</p>
    <div class="draft">${reward.choices.map((inst, i) => cardHtml(inst, { action: "draft", arg: i })).join("")}</div>
    <button class="skipbtn" data-action="skipdraft">Skip — keep my deck lean</button>
  </div>`;
}

export function eventHtml(run, ev) {
  return `${topbarHtml(run)}<div class="panel">
    <div style="font-size:56px">${ev.glyph}</div>
    <h2>${esc(ev.title)}</h2><p class="sub">${esc(ev.text)}</p>
    <div class="choices">${ev.choices.map((ch, i) => `
      <button class="choice" data-action="event" data-arg="${i}"><b>${esc(ch.label)}</b>${esc(ch.detail)}</button>`).join("")}
    </div></div>`;
}

export function shopHtml(run, shop) {
  const price = (p) => Math.round(p * (run.relics.includes("vaultkey") ? 0.75 : 1));
  return `${topbarHtml(run)}<div class="panel" style="width:1060px">
    <h2>THE PAWN VAULT</h2>
    <p class="sub">You carry <b style="color:var(--gold2)">${run.gold} gold</b>. Every contract here is legal. Mostly.</p>
    <div class="draft">${shop.cards.map((item, i) => item.sold
      ? `<div class="card unplayable"><div class="cname">SOLD</div></div>`
      : `<div>${cardHtml(item.inst, { action: "buy", arg: i })}
         <div class="goldline" style="margin:8px 0 0">◉ ${price(item.price)}</div></div>`).join("")}
    </div>
    <div class="choices" style="margin-top:18px">
      <button class="choice" data-action="shopremove" ${run.gold < price(75) || shop.removed ? "disabled" : ""}>
        <span class="ic">✂</span><b>Burn a contract</b>Remove a card from your deck.<br><span class="price">◉ ${price(75)}</span></button>
      <button class="choice" data-action="shopheal" ${run.gold < price(50) || run.hp >= run.maxhp ? "disabled" : ""}>
        <span class="ic">♥</span><b>Back-alley surgeon</b>Heal 25 HP.<br><span class="price">◉ ${price(50)}</span></button>
      <button class="choice" data-action="leave"><span class="ic">➜</span><b>Leave the vault</b>Back to the road below.</button>
    </div></div>`;
}

export function restHtml(run) {
  return `${topbarHtml(run)}<div class="panel">
    <div style="font-size:56px">♨</div><h2>A QUIET LEDGER ROOM</h2>
    <p class="sub">Candlelight, warm ink, no collectors. Rest — or sharpen a contract.</p>
    <div class="choices">
      <button class="choice" data-action="restheal"><span class="ic">♥</span><b>Rest</b>
        Heal ${Math.round(run.maxhp * 0.3)} HP (${run.hp}/${run.maxhp}).</button>
      <button class="choice" data-action="restupgrade"><span class="ic">✒</span><b>Rewrite a contract</b>
        Upgrade a card in your deck, permanently.</button>
    </div></div>`;
}

export function treasureHtml(run, relicId) {
  const r = relicId ? RELICS[relicId] : null;
  return `${topbarHtml(run)}<div class="panel">
    <div style="font-size:64px">⬢</div><h2>SEALED VAULT</h2>
    <p class="sub">${r ? `Inside: <b style="color:var(--gold2)">${r.glyph} ${esc(r.name)}</b><br>${esc(r.text)}` : "Gold, and only gold."}
      <br><span class="goldline">+60 gold</span></p>
    <button class="bigbtn" data-action="leave">TAKE IT ALL</button></div>`;
}

export function pickCardHtml(run, title, sub, action) {
  const sorted = [...run.deck].map((inst, i) => ({ inst, i }))
    .sort((a, b) => CARDS[a.inst.id].cost - CARDS[b.inst.id].cost);
  return `${topbarHtml(run)}<div class="panel" style="width:1100px;top:84px">
    <h2>${esc(title)}</h2><p class="sub">${esc(sub)}</p>
    <div class="deckgrid">${sorted.map(({ inst, i }) => cardHtml(inst, { action, arg: i })).join("")}</div>
    <button class="skipbtn" data-action="cancelpick">Cancel</button></div>`;
}

export function endHtml(run, won) {
  const s = run.stats;
  return `<div class="end-wrap ${won ? "" : "defeat"}">
    <div class="title-seal">${won ? "♚" : "☠"}</div>
    <h2>${won ? "LEDGER CLOSED" : "DEBT COLLECTED"}</h2>
    <p class="tagline">${won
      ? "The Ledger King signs his own foreclosure. Every contract in the city below is yours now."
      : "The collector became the collected. Your contracts flutter down into the dark."}</p>
    <div class="end-stats">
      <div><b>${s.battles}</b>battles won</div>
      <div><b>${run.floor + 1}/13</b>floor reached</div>
      <div><b>${run.deck.length}</b>contracts</div>
      <div><b>${run.relics.length}</b>relics</div>
      <div><b>${run.gold}</b>gold</div>
    </div>
    <button class="bigbtn" data-action="start">▶ &nbsp;NEW RUN</button>
    <div class="keys">EVERY RUN DRAFTS A DIFFERENT DECK</div>
  </div>`;
}

export function deckModalHtml(run) {
  const sorted = [...run.deck].sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || a.id.localeCompare(b.id));
  return `<div class="box"><h3>▤ YOUR CONTRACTS (${run.deck.length})</h3>
    <div class="deckgrid">${sorted.map((inst) => cardHtml(inst)).join("")}</div>
    <button class="skipbtn" data-action="closedeck">Close [Esc]</button></div>`;
}
