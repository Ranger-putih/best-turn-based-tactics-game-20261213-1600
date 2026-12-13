// Benteng Bambu — turn engine: hero phase, forecast-then-confirm attacks, enemy phase.
import { GRID, manhattan } from "./config.js";
import { HEROES, ENEMIES, makeUnit, resetIds } from "./units-data.js";
import { MAPS, terrainAt } from "./maps.js";
import { reachableTiles, attackTiles, effectiveRange } from "./pathfind.js";
import { resolveAttack, applyPoison, healAmount } from "./combat.js";
import { planEnemyMove, enemyAct } from "./ai.js";
import { drawGame, buttonLayout } from "./render.js";
import { bindInput } from "./input.js";
import { sfx, ensureAudio } from "./audio.js";
import { applyShot } from "./shots.js";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let seed = 20261213;
const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
export const state = { mapIndex: 0, map: MAPS[0], units: [], turn: 1, phase: "hero", gateHp: 40, log: [], fx: [], over: null, busy: false };
export const ui = { selectedId: null, targetId: null, cursor: { x: 5, y: 4 }, moveTiles: null, attackTiles: null, skillTiles: null, skillMode: false };
function log(s) { state.log.push(s); if (state.log.length > 40) state.log.shift(); }
export function startMap(index) {
  resetIds(); state.mapIndex = index; state.map = MAPS[index];
  state.turn = 1; state.phase = "hero"; state.gateHp = state.map.gateHp;
  state.log = []; state.fx = []; state.over = null; state.busy = false;
  state.units = [
    ...HEROES.map((h, i) => makeUnit(h, "hero", state.map.heroes[i][0], state.map.heroes[i][1])),
    ...state.map.foes.map(([k, x, y]) => makeUnit(ENEMIES[k], "foe", x, y)),
  ];
  log(`${state.map.name}: fajar berkabut, Perampok Kabut mendekat!`);
  log("Pilih unit, gerak ke tile biru, serang musuh di tile merah.");
  select(state.units[0]);
}
function selected() { return state.units.find(u => u.id === ui.selectedId); }
export function refreshOverlays() {
  const sel = selected();
  ui.moveTiles = null; ui.attackTiles = null; ui.skillTiles = null;
  if (!sel || state.phase !== "hero" || state.over) return;
  if (ui.skillMode) { ui.skillTiles = skillTilesFor(sel); return; }
  if (!sel.moved && !sel.acted) {
    const reach = reachableTiles(state, sel);
    ui.moveTiles = new Map([...reach.dist.keys()].map(k => { const [x, y] = k.split(",").map(Number); return [k, { x, y }]; }));
  }
  if (!sel.acted) ui.attackTiles = attackTiles(state, sel);
}
function skillTilesFor(sel) {
  const tiles = [];
  const range = sel.kind === "pemanah" ? [2, 4] : sel.kind === "tabib" ? [0, 2] : [0, 0];
  for (let y = 0; y < GRID.rows; y++) for (let x = 0; x < GRID.cols; x++) {
    const d = Math.abs(x - sel.x) + Math.abs(y - sel.y);
    if (d >= range[0] && d <= range[1]) tiles.push({ x, y });
  }
  return tiles;
}
export function select(unit) {
  if (!unit) return;
  ui.selectedId = unit.id; ui.targetId = null; ui.skillMode = false;
  ui.cursor = { x: unit.x, y: unit.y }; sfx.select(); refreshOverlays();
}
function checkEnd() {
  if (state.over) return true;
  const foes = state.units.some(u => u.alive && u.side === "foe");
  const heroes = state.units.some(u => u.alive && u.side === "hero");
  if (!foes) { state.over = "win"; log("Semua musuh tumbang — kampung selamat!"); sfx.win(); }
  else if (!heroes || state.gateHp <= 0) { state.over = "lose"; log(state.gateHp <= 0 ? "Gerbang jebol!" : "Semua penjaga tumbang!"); sfx.lose(); }
  if (state.over) { ui.moveTiles = ui.attackTiles = ui.skillTiles = null; }
  return !!state.over;
}
function afterHeroAction() {
  ui.targetId = null; ui.skillMode = false; refreshOverlays();
  if (checkEnd()) return;
  const next = state.units.find(u => u.alive && u.side === "hero" && !u.acted);
  const sel = selected();
  if (sel && sel.acted && next) select(next);
}
export function doAttack() {
  const sel = selected(), target = state.units.find(u => u.id === ui.targetId);
  if (!sel || !target || sel.acted || state.phase !== "hero") return;
  ensureAudio();
  if (sel.kind === "tabib" && target.side === "hero") {
    const healed = Math.min(healAmount(sel), target.maxHp - target.hp);
    target.hp += healed; target.poison = 0;
    state.fx.push({ x: target.x, y: target.y, text: "+" + healed + " ♥", color: "#57c96b", t: 0 });
    log(`Tabib Daun menyembuhkan ${target.name} +${healed} HP.`);
    sfx.heal();
  } else {
    const before = target.hp;
    resolveAttack(state, sel, target, rng, log, state.fx);
    if (target.hp < before) sfx.hit(); else sfx.miss();
    if (sel.kind === "pemanah" || sel.kind === "kabut") sfx.bow(); else sfx.slash();
  }
  sel.acted = true; sel.moved = true;
  afterHeroAction();
}
export function doSkill(tile) {
  const sel = selected();
  if (!sel || !sel.skill || sel.cd > 0 || sel.acted) return;
  ensureAudio(); sel.cd = sel.skillCdMax; sel.acted = true; sel.moved = true;
  if (sel.kind === "pendekar") {
    const foes = state.units.filter(u => u.alive && u.side === "foe" && manhattan(sel, u) === 1);
    log(`Tebasan Melingkar mengenai ${foes.length} musuh!`);
    for (const f of foes) { f.hp -= 9; f.flash = 1; state.fx.push({ x: f.x, y: f.y, text: "-9", color: "#ffd34d", t: 0 }); if (f.hp <= 0) { f.alive = false; log(`${f.name} tumbang!`); } }
    sfx.slash();
  } else if (sel.kind === "pemanah" && tile) {
    const foes = state.units.filter(u => u.alive && u.side === "foe" && Math.abs(u.x - tile.x) <= 1 && Math.abs(u.y - tile.y) <= 1);
    log(`Hujan Anak Panah di (${tile.x},${tile.y}) mengenai ${foes.length} musuh!`);
    for (const f of foes) { f.hp -= 8; f.flash = 1; state.fx.push({ x: f.x, y: f.y, text: "-8", color: "#ffd34d", t: 0 }); if (f.hp <= 0) { f.alive = false; log(`${f.name} tumbang!`); } }
    sfx.bow();
  } else if (sel.kind === "tabib") {
    const ally = state.units.filter(u => u.alive && u.side === "hero" && manhattan(sel, u) <= 2).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (ally) { const h = Math.min(18, ally.maxHp - ally.hp); ally.hp += h; ally.poison = 0;
      state.fx.push({ x: ally.x, y: ally.y, text: "+" + h + " ♥", color: "#57c96b", t: 0 }); log(`Ramuan Daun: ${ally.name} +${h} HP, racun bersih.`); }
    sfx.heal();
  } else if (sel.kind === "kentongan") {
    for (const u of state.units) if (u.alive && u.side === "hero") { u.buffMove = 2; u.buffDmg = 3; }
    log("Tabuh Penyemangat! Semua kawan +2 gerak, +3 damage giliran ini/berikut.");
    sfx.kentongan();
  }
  afterHeroAction();
}
export function endTurn() {
  if (state.phase !== "hero" || state.over || state.busy) return;
  ensureAudio(); state.phase = "foe"; state.busy = true;
  ui.targetId = null; ui.moveTiles = ui.attackTiles = ui.skillTiles = null;
  log(`— Fase musuh, giliran ${state.turn} —`);
  applyPoison(state, "foe", log, state.fx);
  if (checkEnd()) { state.busy = false; return; }
  const foes = state.units.filter(u => u.alive && u.side === "foe").sort((a, b) => b.speed - a.speed);
  let i = 0;
  const step = () => {
    if (checkEnd()) { state.busy = false; return; }
    if (i >= foes.length) { newHeroTurn(); return; }
    const foe = foes[i++];
    if (foe.alive) {
      const dest = planEnemyMove(state, foe);
      foe.x = dest.x; foe.y = dest.y;
      enemyAct(state, foe, rng, log, state.fx, (dmg, who) => {
        state.gateHp -= dmg;
        state.fx.push({ x: 3, y: 4, text: "Gerbang -" + dmg, color: "#ff8a7a", t: 0 });
        log(`${who.name} ${who.kind === "obor" ? "MEMBAKAR" : "menghantam"} gerbang: -${dmg} HP gerbang (${Math.max(0, state.gateHp)}/${state.map.gateHp})`);
        sfx.hit();
      });
    }
    setTimeout(step, 520);
  };
  setTimeout(step, 420);
}
function newHeroTurn() {
  state.turn++; state.phase = "hero"; state.busy = false;
  applyPoison(state, "hero", log, state.fx);
  for (const u of state.units) {
    if (u.side === "hero") { u.moved = false; u.acted = false; if (u.cd > 0) u.cd--; }
  }
  log(`— Giliran ${state.turn}: fase kawan —`);
  if (!checkEnd()) { const first = state.units.find(u => u.alive && u.side === "hero"); if (first) select(first); }
}
export function clickTile(x, y) {
  ensureAudio(); ui.cursor = { x, y };
  if (state.over) { if (state.over === "win" && state.mapIndex < 2) startMap(state.mapIndex + 1); return; }
  if (state.phase !== "hero" || state.busy) return;
  const sel = selected();
  const clicked = state.units.find(u => u.alive && u.x === x && u.y === y);
  if (ui.skillMode && sel) {
    if (ui.skillTiles && ui.skillTiles.some(t => t.x === x && t.y === y)) doSkill({ x, y });
    else { ui.skillMode = false; refreshOverlays(); }
    return;
  }
  if (clicked && clicked.side === "hero" && sel && sel.kind === "tabib" && clicked !== sel && !sel.acted && manhattan(sel, clicked) <= 2) {
    if (ui.targetId === clicked.id) doAttack(); else { ui.targetId = clicked.id; log(`Sembuhkan ${clicked.name}? Klik lagi / tombol untuk konfirmasi.`); }
    return;
  }
  if (clicked && clicked.side === "hero") { select(clicked); return; }
  if (clicked && clicked.side === "foe" && sel && !sel.acted) {
    const r = effectiveRange(state, sel), d = manhattan(sel, clicked);
    if (d >= r.minR && d <= r.maxR) {
      if (ui.targetId === clicked.id) doAttack();
      else { ui.targetId = clicked.id; sfx.select(); }
      return;
    }
    log(`${clicked.name} di luar range ${sel.name} (${r.minR}-${r.maxR}). Dekati dulu lewat tile biru.`);
    ui.targetId = null; return;
  }
  if (sel && !sel.moved && !sel.acted && ui.moveTiles && ui.moveTiles.has(x + "," + y)) {
    sel.x = x; sel.y = y; sel.moved = true; ui.targetId = null;
    const terr = terrainAt(state.map, x, y);
    log(`${sel.name} bergerak ke ${terr === "H" ? "bukit (high ground!)" : terr === "F" ? "hutan aren (cover)" : terr === "~" ? "sungai" : "sawah"}.`);
    sfx.move(); refreshOverlays(); return;
  }
  ui.targetId = null;
}
export function pressButton(id) {
  ensureAudio();
  if (id === "attack") doAttack();
  else if (id === "skill") { const sel = selected(); if (!sel) return;
    if (sel.kind === "pemanah") { ui.skillMode = true; refreshOverlays(); log("Hujan Anak Panah: klik tile emas (jarak 2-4)."); }
    else doSkill(null); }
  else if (id === "wait") { const sel = selected(); if (sel) { sel.acted = true; sel.moved = true; log(`${sel.name} menunggu.`); afterHeroAction(); } }
  else if (id === "end") endTurn();
  else if (id === "restart") startMap(state.over === "win" && state.mapIndex === 2 ? 0 : state.mapIndex);
}
export function keyAction(key) {
  const sel = selected();
  if (key === "Tab") { const heroes = state.units.filter(u => u.alive && u.side === "hero" && !u.acted);
    const idx = heroes.findIndex(u => u.id === ui.selectedId); if (heroes.length) select(heroes[(idx + 1) % heroes.length]); }
  else if (["1", "2", "3", "4"].includes(key)) { const h = state.units.filter(u => u.side === "hero")[Number(key) - 1]; if (h && h.alive) select(h); }
  else if (key === " ") endTurn();
  else if (key === "Escape") { ui.targetId = null; ui.skillMode = false; refreshOverlays(); }
  else if (key === "Enter") { if (state.over === "win" && state.mapIndex < 2) startMap(state.mapIndex + 1);
    else if (ui.targetId) doAttack(); else clickTile(ui.cursor.x, ui.cursor.y); }
  else if (key === "r" || key === "R") startMap(state.over === "win" && state.mapIndex === 2 ? 0 : state.mapIndex);
  else if (key === "q" || key === "Q") pressButton("skill");
  void sel;
}
startMap(0);
applyShot(state, ui, { select, refreshOverlays, log, startMap });
bindInput(canvas, state, ui, { clickTile, pressButton, keyAction, buttonLayout });
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  for (const u of state.units) if (u.flash > 0) u.flash = Math.max(0, u.flash - dt * 2.2);
  for (const f of state.fx) f.t += dt;
  state.fx = state.fx.filter(f => f.t < 1.4);
  drawGame(ctx, state, ui, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
