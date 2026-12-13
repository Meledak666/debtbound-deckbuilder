/** relics.js — passive treasures and the strange rooms of the Ledger Below. */
export const RELICS = {
  waxseal:   { name:"Wax Seal of Mercy", glyph:"✿", text:"The collector bills 1 less damage each turn." },
  coinpurse: { name:"Bottomless Coin Purse", glyph:"◉", text:"Gain 8 gold after every battle." },
  ledger:    { name:"Second Ledger", glyph:"▤", text:"Draw 1 extra card on turn 1 of each battle." },
  inkwell:   { name:"Iron Inkwell", glyph:"✒", text:"Start each battle with 6 Block." },
  hourglass: { name:"Borrowed Hourglass", glyph:"◷", text:"Gain 1 Energy on turn 1 of each battle." },
  fang:      { name:"Collector's Fang", glyph:"†", text:"Your first Attack each battle deals +4 damage." },
  scales:    { name:"Honest Scales", glyph:"⚖", text:"Settling Debt also heals 1 per token." },
  vaultkey:  { name:"Vault Key", glyph:"⚿", text:"Shops charge 25% less." },
  heart:     { name:"Paper Heart", glyph:"♥", text:"Heal 4 HP after every battle." },
  crown:     { name:"Cracked Crown", glyph:"♛", text:"Start each battle with 1 Strength." },
};

export const EVENTS = [
  { id:"fountain", glyph:"♨", title:"The Ink Fountain",
    text:"Black ink bubbles up through a cracked basin. A sign reads: DRINK AND REMEMBER EVERY DEBT.",
    choices:[
      { label:"Drink deep", detail:"Heal 18 HP, take 2 Debt into your next battle.", fx:{ heal:18, debtNext:2 } },
      { label:"Fill a flask", detail:"Gain a random card.", fx:{ card:true } },
      { label:"Walk away", detail:"Nothing happens.", fx:{} },
    ] },
  { id:"beggar", glyph:"♟", title:"The Beggar King",
    text:"A ragged monarch of the tunnels holds out a golden cup. \"A coin for the crown, collector?\"",
    choices:[
      { label:"Give 40 gold", detail:"He blesses your ledger: upgrade a random card.", fx:{ gold:-40, upgrade:true } },
      { label:"Shake him down", detail:"Gain 55 gold. He curses you: lose 8 HP.", fx:{ gold:55, hp:-8 } },
      { label:"Bow and leave", detail:"Nothing happens.", fx:{} },
    ] },
  { id:"shrine", glyph:"✦", title:"Shrine of Forgiveness",
    text:"Candles burn before a statue with empty, open hands. Old contracts smoulder in a brazier.",
    choices:[
      { label:"Burn a contract", detail:"Remove a card from your deck.", fx:{ remove:true } },
      { label:"Pray for strength", detail:"Gain 6 max HP and heal 6.", fx:{ maxhp:6, heal:6 } },
      { label:"Leave an offering", detail:"Pay 30 gold, gain a relic.", fx:{ gold:-30, relic:true } },
    ] },
  { id:"gambler", glyph:"⚄", title:"The Dice Gambler",
    text:"\"Double or nothing, collector! The dice remember what you owe.\"",
    choices:[
      { label:"Bet 50 gold", detail:"50% to win 110 gold, else lose the bet.", fx:{ gamble:50 } },
      { label:"Bet your blood", detail:"Lose 10 HP, gain a rare card.", fx:{ hp:-10, rareCard:true } },
      { label:"Refuse the game", detail:"Nothing happens.", fx:{} },
    ] },
];
