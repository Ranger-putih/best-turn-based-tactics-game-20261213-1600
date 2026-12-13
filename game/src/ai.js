// Enemy AI: torch-bearers hunt the gate, others hunt the weakest hero; boss splashes fog.
import { manhattan } from "./config.js";
import { gateTiles } from "./maps.js";
import { reachableTiles } from "./pathfind.js";
import { resolveAttack, forecast } from "./combat.js";
export function chooseTarget(state, foe) {
  const heroes = state.units.filter(u => u.alive && u.side === "hero");
  if (!heroes.length) return null;
  if (foe.kind === "obor") return null; // gate first
  return heroes.slice().sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp) || manhattan(foe, a) - manhattan(foe, b))[0];
}
export function planEnemyMove(state, foe) {
  const gates = gateTiles(state.map);
  const target = chooseTarget(state, foe);
  const goal = target || gates[0];
  const reach = reachableTiles(state, foe);
  let best = { x: foe.x, y: foe.y }, bestScore = 1e9;
  const consider = (x, y) => {
    const dGoal = Math.abs(x - goal.x) + Math.abs(y - goal.y);
    const inRange = target && Math.abs(x - target.x) + Math.abs(y - target.y) >= foe.minR
      && Math.abs(x - target.x) + Math.abs(y - target.y) <= foe.maxR;
    const nearGate = gates.some(g => Math.abs(x - g.x) + Math.abs(y - g.y) === 1);
    let score = dGoal * 10 - (inRange ? 60 : 0) - (nearGate && foe.kind === "obor" ? 80 : 0);
    if (score < bestScore) { bestScore = score; best = { x, y }; }
  };
  consider(foe.x, foe.y);
  for (const k of reach.dist.keys()) { const [x, y] = k.split(",").map(Number); consider(x, y); }
  return best;
}
export function enemyAct(state, foe, rng, log, fx, damageGate) {
  const gates = gateTiles(state.map);
  const adjacentGate = gates.find(g => manhattan(foe, g) === 1);
  const heroes = state.units.filter(u => u.alive && u.side === "hero");
  const inRange = heroes.filter(h => { const d = manhattan(foe, h); return d >= foe.minR && d <= foe.maxR; })
    .sort((a, b) => forecast(state, foe, b).dmg - forecast(state, foe, a).dmg || a.hp - b.hp);
  if (foe.kind === "boss" && inRange.length) {
    log(`Juragan Kabut menyemburkan kabut beracun!`);
    for (const h of heroes.filter(h => manhattan(foe, h) <= 2)) {
      h.hp -= 8; h.poison = Math.max(h.poison, 1); h.flash = 1;
      fx.push({ x: h.x, y: h.y, text: "-8 kabut", color: "#c9a7eb", t: 0 });
      if (h.hp <= 0) { h.alive = false; log(`${h.name} tumbang dalam kabut!`); }
    }
    return;
  }
  if (adjacentGate && (foe.kind === "obor" || !inRange.length)) {
    const dmg = foe.kind === "obor" ? foe.dmg * 2 : foe.dmg;
    damageGate(dmg, foe);
    return;
  }
  if (inRange.length) resolveAttack(state, foe, inRange[0], rng, log, fx);
  else if (adjacentGate) damageGate(foe.dmg, foe);
  else log(`${foe.name} maju menembus kabut.`);
}
