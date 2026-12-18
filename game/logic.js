// Lantern Market Duel — pure game logic (no DOM), shared by the page and tests.
export const SUITS = {
  api:    { icon: "🔥", name: "Api",    color: "#ff7a45" },
  laut:   { icon: "🌊", name: "Laut",   color: "#3fb6d9" },
  rempah: { icon: "🌿", name: "Rempah", color: "#7bc96f" },
  angin:  { icon: "🪁", name: "Angin",  color: "#c9a7eb" },
};
// cost, atk, hp; kw: haste | taunt | shield ; fx on play
export const CARDS = [
  { id:"sate",    name:"Sate Ember Imp",     suit:"api",    cost:1, atk:2, hp:1, art:"🍢", text:"A tiny grill spirit, always first to the coals." },
  { id:"lampion", name:"Lantern Keeper",     suit:"angin",  cost:1, atk:1, hp:3, art:"🏮", text:"Her light never gutters, even in a storm." },
  { id:"nelayan", name:"Dawn Fisher",        suit:"laut",   cost:2, atk:2, hp:3, art:"🎣", text:"Casts before sunrise, catches secrets." },
  { id:"cabai",   name:"Cabai Daredevil",    suit:"rempah", cost:2, atk:3, hp:2, art:"🌶️", kw:"haste", text:"Haste. Too hot to wait a turn." },
  { id:"becak",   name:"Becak Charger",      suit:"angin",  cost:2, atk:3, hp:2, art:"🛺", kw:"haste", text:"Haste. Rings his bell and charges." },
  { id:"karang",  name:"Coral Bulwark",      suit:"laut",   cost:3, atk:1, hp:6, art:"🪸", kw:"taunt", text:"Taunt. The reef protects its own." },
  { id:"kunyit",  name:"Turmeric Alchemist", suit:"rempah", cost:3, atk:2, hp:4, art:"🧪", fx:"heal3", text:"On play: restore 3 Life to your hero." },
  { id:"wayang",  name:"Shadow Puppeteer",   suit:"angin",  cost:3, atk:3, hp:3, art:"🎭", fx:"draw1", text:"On play: draw a card." },
  { id:"naga",    name:"Kite Dragon",        suit:"angin",  cost:4, atk:4, hp:4, art:"🐉", text:"Paper wings, monsoon heart." },
  { id:"bajak",   name:"Spice Corsair",      suit:"laut",   cost:4, atk:5, hp:3, art:"🏴‍☠️", text:"Steals nutmeg and never pays harbour fees." },
  { id:"merapi",  name:"Merapi Golem",       suit:"api",    cost:5, atk:5, hp:6, art:"🌋", kw:"taunt", text:"Taunt. Born of ash, sworn to the market." },
  { id:"ratu",    name:"Night Market Queen", suit:"rempah", cost:6, atk:6, hp:7, art:"👑", fx:"buffAll", text:"On play: your other allies gain +1/+1." },
  { id:"sambal",  name:"Sambal Splash",      suit:"rempah", cost:1, spell:true, art:"🥣", fx:"burn2", text:"Spell: deal 2 damage to the enemy hero." },
  { id:"ombak",   name:"Harbour Wave",       suit:"laut",   cost:3, spell:true, art:"🌊", fx:"wave", text:"Spell: deal 2 damage to all enemy allies." },
  { id:"kopi",    name:"Kopi Tubruk",        suit:"api",    cost:2, spell:true, art:"☕", fx:"draw2", text:"Spell: draw 2 cards. Strong enough to stand a spoon." },
  { id:"berkat",  name:"Market Blessing",    suit:"angin",  cost:2, spell:true, art:"✨", fx:"heal5", text:"Spell: restore 5 Life to your hero." },
];
const byId = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const cardById = id => byId[id];

let uid = 1;
export function makeDeck(rng = Math.random) {
  const ids = [];
  for (const c of CARDS) { ids.push(c.id); if (c.cost <= 3) ids.push(c.id); }
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}
function hero(name, art) {
  return { name, art, life: 20, maxLife: 20, mana: 0, maxMana: 0,
           deck: [], hand: [], board: [], discard: [] };
}
export function newGame(rng = Math.random, difficulty = "normal") {
  const g = { turn: 1, active: "player", over: null, log: [], difficulty,
              player: hero("You — Stall Keeper", "🧑‍🍳"),
              enemy: hero("Rival — Baron Bara", "🎩") };
  if (difficulty === "hard") { g.enemy.life = 24; g.enemy.maxLife = 24; }
  if (difficulty === "easy") { g.enemy.life = 16; g.enemy.maxLife = 16; }
  g.enemy.maxMana = 1; // Baron Bara opens his stall first: +1 lantern ramp
  g.player.deck = makeDeck(rng); g.enemy.deck = makeDeck(rng);
  for (let i = 0; i < 4; i++) draw(g.player);
  for (let i = 0; i < 4; i++) draw(g.enemy);
  startTurn(g, "player");
  g.log.push("The lanterns are lit. Your move, Stall Keeper!");
  return g;
}
export function draw(h) {
  if (!h.deck.length) { h.deck = h.discard.splice(0); }
  if (h.deck.length && h.hand.length < 8) h.hand.push(h.deck.pop());
}
export function startTurn(g, who) {
  const h = g[who];
  g.active = who;
  h.maxMana = Math.min(8, h.maxMana + 1);
  h.mana = h.maxMana;
  for (const m of h.board) m.ready = true;
  draw(h);
}
function checkOver(g) {
  if (g.enemy.life <= 0) g.over = "win";
  else if (g.player.life <= 0) g.over = "loss";
  return g.over;
}
export function playCard(g, who, handIndex) {
  const h = g[who], foe = g[who === "player" ? "enemy" : "player"];
  const id = h.hand[handIndex];
  if (!id) return { ok: false, why: "no card" };
  const c = byId[id];
  if (c.cost > h.mana) return { ok: false, why: "not enough lanterns" };
  if (!c.spell && h.board.length >= 4) return { ok: false, why: "board full" };
  h.hand.splice(handIndex, 1);
  h.mana -= c.cost;
  if (c.spell) {
    h.discard.push(id);
    applyFx(g, who, c.fx);
    g.log.push(`${h.name} casts ${c.name}.`);
  } else {
    const m = { uid: uid++, cardId: id, atk: c.atk, hp: c.hp, maxHp: c.hp,
                ready: c.kw === "haste" };
    h.board.push(m);
    if (c.fx) applyFx(g, who, c.fx, m);
    g.log.push(`${h.name} plays ${c.name} (${c.atk}/${c.hp}).`);
  }
  checkOver(g);
  return { ok: true };
}
function applyFx(g, who, fx, self) {
  const h = g[who], foe = g[who === "player" ? "enemy" : "player"];
  if (fx === "burn2") foe.life -= 2;
  if (fx === "heal3") h.life = Math.min(h.maxLife, h.life + 3);
  if (fx === "heal5") h.life = Math.min(h.maxLife, h.life + 5);
  if (fx === "draw1") draw(h);
  if (fx === "draw2") { draw(h); draw(h); }
  if (fx === "wave") { for (const m of foe.board) m.hp -= 2; sweep(g); }
  if (fx === "buffAll") for (const m of h.board) if (m !== self) { m.atk++; m.hp++; m.maxHp++; }
}
export function sweep(g) {
  for (const who of ["player", "enemy"]) {
    const h = g[who];
    for (const m of [...h.board]) if (m.hp <= 0) {
      h.board.splice(h.board.indexOf(m), 1);
      h.discard.push(m.cardId);
      g.log.push(`${byId[m.cardId].name} leaves the stall.`);
    }
  }
}
export function legalTargets(g, who) {
  const foe = g[who === "player" ? "enemy" : "player"];
  const taunts = foe.board.filter(m => byId[m.cardId].kw === "taunt");
  return taunts.length ? taunts.map(m => m.uid) : [...foe.board.map(m => m.uid), "hero"];
}
// target: enemy minion uid or "hero"
export function attack(g, who, attackerUid, target) {
  const h = g[who], foe = g[who === "player" ? "enemy" : "player"];
  const a = h.board.find(m => m.uid === attackerUid);
  if (!a || !a.ready) return { ok: false, why: "not ready" };
  if (!legalTargets(g, who).includes(target)) return { ok: false, why: "taunt blocks" };
  a.ready = false;
  if (target === "hero") {
    foe.life -= a.atk;
    g.log.push(`${byId[a.cardId].name} hits ${foe.name} for ${a.atk}.`);
  } else {
    const d = foe.board.find(m => m.uid === target);
    d.hp -= a.atk; a.hp -= d.atk;
    g.log.push(`${byId[a.cardId].name} trades with ${byId[d.cardId].name}.`);
    sweep(g);
  }
  checkOver(g);
  return { ok: true };
}
// Greedy AI: play affordable cards (biggest first), then attack.
export function aiTurn(g) {
  startTurn(g, "enemy");
  let guard = 0;
  while (!g.over && guard++ < 20) {
    const idx = g.enemy.hand
      .map((id, i) => [byId[id].cost, i])
      .filter(([cost]) => cost <= g.enemy.mana)
      .sort((a, b) => b[0] - a[0])[0];
    if (!idx) break;
    if (!playCard(g, "enemy", idx[1]).ok) break;
  }
  for (const m of [...g.enemy.board]) {
    if (g.over || !m.ready) continue;
    const targets = legalTargets(g, "enemy");
    // Prefer a favourable trade: kill a minion and survive.
    const trade = g.player.board.find(d =>
      targets.includes(d.uid) && m.atk >= d.hp && d.atk < m.hp);
    const taunt = g.player.board.find(d => targets.includes(d.uid) && byId[d.cardId].kw === "taunt");
    attack(g, "enemy", m.uid, trade ? trade.uid : taunt ? taunt.uid : "hero");
  }
  if (!g.over) { g.turn++; startTurn(g, "player"); }
}
export function score(g) {
  return Math.max(0, g.player.life * 10 + g.player.board.length * 25 +
    g.turn * 5 + (g.over === "win" ? 500 : 0));
}
