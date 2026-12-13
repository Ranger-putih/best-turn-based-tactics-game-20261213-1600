// Combat: forecast before you commit, cover/flanking/counterattack, poison & heal.
import { TERRAIN, clamp, manhattan } from "./config.js";
import { terrainAt } from "./maps.js";
import { effectiveRange } from "./pathfind.js";
export function flankBonus(state, attacker, defender) {
  // +3 damage when an ally stands on the opposite side of the defender.
  const dx = Math.sign(defender.x - attacker.x), dy = Math.sign(defender.y - attacker.y);
  const ox = defender.x + dx, oy = defender.y + dy;
  return state.units.some(u => u.alive && u.side === attacker.side && u !== attacker && u.x === ox && u.y === oy) ? 3 : 0;
}
export function forecast(state, attacker, defender) {
  const cover = TERRAIN[terrainAt(state.map, defender.x, defender.y)].cover;
  const hill = effectiveRange(state, attacker).hill ? 2 : 0;
  const flank = flankBonus(state, attacker, defender);
  const dmg = Math.max(1, attacker.dmg + attacker.buffDmg + hill + flank);
  const hit = clamp(92 - cover - (terrainAt(state.map, defender.x, defender.y) === "F" ? 0 : 0), 45, 97);
  const counter = defender.alive && defender.minR <= 1 && manhattan(attacker, defender) === 1
    ? Math.max(1, Math.round(defender.dmg * 0.6)) : 0;
  return { dmg, hit, cover, flank, hill, counter,
    lethal: dmg >= defender.hp,
    note: cover ? `Cover hutan/bukit: peluang kena turun` : flank ? "Flanking! Ally di sisi seberang" : hill ? "High ground bukit" : "Lapangan terbuka" };
}
export function resolveAttack(state, attacker, defender, rng, log, fx) {
  const f = forecast(state, attacker, defender);
  if (rng() * 100 >= f.hit) {
    log(`${attacker.name} menyerang ${defender.name} — MELESET! (${f.hit}% kena, ${f.note.toLowerCase()})`);
    fx.push({ x: defender.x, y: defender.y, text: "MELESET", color: "#fff", t: 0 });
    return f;
  }
  defender.hp -= f.dmg; defender.flash = 1;
  fx.push({ x: defender.x, y: defender.y, text: "-" + f.dmg, color: "#ffd34d", t: 0 });
  log(`${attacker.name} → ${defender.name}: ${f.dmg} damage${f.flank ? " (flanking +3)" : ""}${f.hill ? " (bukit +2)" : ""}. HP ${Math.max(0, defender.hp)}/${defender.maxHp}`);
  if (attacker.kind === "tabib" && defender.side === "foe") {
    defender.poison = 2; log(`Racun daun bekerja pada ${defender.name} (2 giliran).`);
  }
  if (defender.hp <= 0) { defender.alive = false; log(`${defender.name} tumbang!`); return f; }
  if (f.counter && attacker.alive) {
    attacker.hp -= f.counter; attacker.flash = 1;
    fx.push({ x: attacker.x, y: attacker.y, text: "-" + f.counter, color: "#ff9d5c", t: 0 });
    log(`${defender.name} membalas (counterattack) ${f.counter} damage.`);
    if (attacker.hp <= 0) { attacker.alive = false; log(`${attacker.name} tumbang oleh counterattack!`); }
  }
  return f;
}
export function healAmount(healer) { return 12; }
export function applyPoison(state, side, log, fx) {
  for (const u of state.units) {
    if (u.alive && u.side === side && u.poison > 0) {
      u.hp -= 4; u.poison--; u.flash = 1;
      fx.push({ x: u.x, y: u.y, text: "-4 racun", color: "#9be15d", t: 0 });
      log(`Racun daun: ${u.name} -4 HP.`);
      if (u.hp <= 0) { u.alive = false; log(`${u.name} tumbang oleh racun!`); }
    }
  }
}
