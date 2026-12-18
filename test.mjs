import assert from "node:assert";
import { CARDS, newGame, playCard, attack, aiTurn, legalTargets, cardById } from "./game/logic.js";

assert.equal(CARDS.length, 16, "16 original cards");
assert.equal(new Set(CARDS.map(c => c.id)).size, 16, "unique ids");
for (const c of CARDS) { assert.ok(c.cost >= 1 && c.cost <= 6); assert.ok(c.text.length > 10); }

let seed = 7; const rng = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
const g = newGame(rng);
assert.equal(g.player.life, 20); assert.equal(g.enemy.life, 20);
assert.equal(g.player.hand.length, 5, "4 dealt + turn draw");
assert.equal(g.player.mana, 1);

// unaffordable card refused, affordable plays and spends mana
const pricey = g.player.hand.findIndex(id => cardById(id).cost > 1);
if (pricey >= 0) assert.equal(playCard(g, "player", pricey).ok, false);
g.player.hand = ["sate"]; g.player.mana = 3;
assert.equal(playCard(g, "player", 0).ok, true);
assert.equal(g.player.mana, 2); assert.equal(g.player.board.length, 1);
assert.equal(g.player.board[0].ready, false, "summoning sickness");

// haste can attack immediately; taunt blocks hero
g.player.hand = ["cabai"]; playCard(g, "player", 0);
const cabai = g.player.board.find(m => m.cardId === "cabai");
assert.equal(cabai.ready, true);
g.enemy.board = [{ uid: 9991, cardId: "karang", atk: 1, hp: 6, maxHp: 6, ready: false }];
assert.deepEqual(legalTargets(g, "player"), [9991]);
assert.equal(attack(g, "player", cabai.uid, "hero").ok, false, "taunt blocks");
assert.equal(attack(g, "player", cabai.uid, 9991).ok, true);
assert.equal(g.enemy.board[0].hp, 3, "3 atk into coral");
assert.equal(cabai.hp, 1, "takes 1 back");

// spells: burn + heal cap
g.player.hand = ["sambal", "berkat"]; g.player.mana = 8; g.player.life = 19;
playCard(g, "player", 0); assert.equal(g.enemy.life, 18);
playCard(g, "player", 0); assert.equal(g.player.life, 20, "heal capped");

// full AI games terminate with a winner (balance smoke test)
let wins = 0, losses = 0;
for (let n = 0; n < 60; n++) {
  let s = 1000 + n * 131;
  const r = () => (s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
  const gg = newGame(r);
  let guard = 0;
  while (!gg.over && guard++ < 200) {
    let i;
    while ((i = gg.player.hand.findIndex(id => cardById(id).cost <= gg.player.mana)) >= 0
      && playCard(gg, "player", i).ok) {}
    for (const m of [...gg.player.board]) {
      if (!m.ready || gg.over) continue;
      const t = legalTargets(gg, "player");
      attack(gg, "player", m.uid, t.includes("hero") ? "hero" : t[0]);
    }
    if (!gg.over) aiTurn(gg);
  }
  assert.ok(gg.over, "game " + n + " terminates");
  gg.over === "win" ? wins++ : losses++;
}
console.log(`ALL TESTS PASS · greedy-vs-AI 60 games: ${wins}W/${losses}L`);
