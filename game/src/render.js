// Canvas rendering: dawn rice fields, bamboo fence, fog, distinct unit silhouettes.
import { VIEW, GRID, PANEL, COLORS, TERRAIN, tileCenter } from "./config.js";
import { terrainAt } from "./maps.js";
import { forecast } from "./combat.js";
export function buttonLayout(state, ui) {
  const x = PANEL.x + 16, w = 210, h = 42, y = 468;
  const sel = state.units.find(u => u.id === ui.selectedId);
  return [
    { id: "attack", label: ui.targetId ? "⚔ SERANG!" : "⚔ Serang (klik musuh merah)", x, y, w: 440, h, enabled: !!ui.targetId },
    { id: "skill", label: sel && sel.skill ? `✦ ${sel.skill}${sel.cd ? " (" + sel.cd + ")" : ""}` : "✦ Skill", x, y: y + 50, w, h, enabled: !!(sel && sel.skill && !sel.cd && !sel.acted && state.phase === "hero") },
    { id: "wait", label: "⏳ Selesai unit ini", x: x + 230, y: y + 50, w, h, enabled: !!(sel && state.phase === "hero") },
    { id: "end", label: "▶ AKHIRI GILIRAN (Spasi)", x, y: y + 100, w, h, enabled: state.phase === "hero" && !state.over },
    { id: "restart", label: "↺ Ulang map (R)", x: x + 230, y: y + 100, w, h, enabled: true },
  ];
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function text(c, s, x, y, size = 15, color = COLORS.ink, bold = false, align = "left") {
  c.font = `${bold ? "800 " : ""}${size}px system-ui, sans-serif`; c.fillStyle = color; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}
function drawTerrain(c, state, t) {
  for (let y = 0; y < GRID.rows; y++) for (let x = 0; x < GRID.cols; x++) {
    const ch = terrainAt(state.map, x, y), px = GRID.x + x * GRID.tile, py = GRID.y + y * GRID.tile, s = GRID.tile;
    const base = { ".": (x + y) % 2 ? "#8fbf5a" : "#9ccb67", F: "#3d7a44", H: "#c2a15c", "~": "#3f8fb5", B: "#7a9a3d", G: "#8a6a35", j: "#a67c4a", b: "#9a5b33" }[ch];
    c.fillStyle = base; c.fillRect(px, py, s, s);
    if (ch === ".") { c.strokeStyle = "rgba(255,244,180,0.5)"; c.lineWidth = 2;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(px + 10 + i * 18, py + s - 8); c.quadraticCurveTo(px + 14 + i * 18, py + 28, px + 8 + i * 18, py + 14); c.stroke(); } }
    if (ch === "~") { c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 3;
      for (let i = 0; i < 2; i++) { const yy = py + 18 + i * 24 + Math.sin(t / 500 + x + i) * 2; c.beginPath(); c.moveTo(px + 6, yy); c.quadraticCurveTo(px + s / 2, yy - 7, px + s - 6, yy); c.stroke(); } }
    if (ch === "F") { for (const [ox, oy] of [[18, 22], [40, 16], [30, 40]]) {
      c.fillStyle = "#5a4632"; c.fillRect(px + ox - 2, py + oy, 4, 16);
      c.fillStyle = "#1e5c33"; c.beginPath(); c.arc(px + ox, py + oy - 4, 13, 0, 7); c.fill();
      c.fillStyle = "#2e7d4f"; c.beginPath(); c.arc(px + ox - 4, py + oy - 9, 9, 0, 7); c.fill(); } }
    if (ch === "H") { c.fillStyle = "#a98743"; c.beginPath(); c.moveTo(px + 6, py + s - 8); c.lineTo(px + s / 2, py + 12); c.lineTo(px + s - 6, py + s - 8); c.closePath(); c.fill();
      c.fillStyle = "#e8d29a"; c.beginPath(); c.moveTo(px + s / 2 - 8, py + 26); c.lineTo(px + s / 2, py + 12); c.lineTo(px + s / 2 + 8, py + 26); c.closePath(); c.fill(); }
    if (ch === "B" || ch === "G") { for (let i = 0; i < 4; i++) { const bx = px + 6 + i * 14;
      c.fillStyle = i % 2 ? "#c9a84c" : "#b8933a"; c.fillRect(bx, py + 6, 9, s - 12);
      c.fillStyle = "rgba(90,64,20,0.7)"; c.fillRect(bx, py + 20, 9, 3); c.fillRect(bx, py + 42, 9, 3); }
      if (ch === "G") { c.fillStyle = "#6e4f22"; c.fillRect(px + 2, py + 2, s - 4, 10); text(c, "GERBANG", px + s / 2, py + s - 8, 11, "#fff7dd", true, "center"); } }
    if (ch === "j") { c.fillStyle = "#8a6535"; for (let i = 0; i < 4; i++) c.fillRect(px + 4, py + 6 + i * 14, s - 8, 9); }
    if (ch === "b") { c.fillStyle = "#7a4526"; c.beginPath(); c.moveTo(px + 2, py + 26); c.lineTo(px + s / 2, py + 4); c.lineTo(px + s - 2, py + 26); c.closePath(); c.fill();
      c.fillStyle = "#e8d9b0"; c.fillRect(px + 12, py + 26, s - 24, s - 30); text(c, "BALAI", px + s / 2, py + s - 9, 11, "#5a3a1a", true, "center"); }
    c.strokeStyle = "rgba(23,37,28,0.28)"; c.lineWidth = 1; c.strokeRect(px + 0.5, py + 0.5, s - 1, s - 1);
  }
}
function drawUnit(c, u, state, ui, t) {
  if (!u.alive) return;
  const { px, py } = tileCenter(u.x, u.y);
  const bob = Math.sin(t / 420 + u.bobSeed) * 1.6;
  const done = u.side === "hero" && u.acted && state.phase === "hero";
  c.save(); if (done) c.globalAlpha = 0.55;
  c.fillStyle = "rgba(0,0,0,0.28)"; c.beginPath(); c.ellipse(px, py + 24, 19, 6, 0, 0, 7); c.fill();
  // team ring
  c.lineWidth = 4; c.strokeStyle = u.side === "hero" ? "#ffd34d" : "#e84034";
  c.beginPath(); c.arc(px, py + 8, 21, 0, 7); c.stroke();
  if (ui.selectedId === u.id) { c.lineWidth = 3; c.strokeStyle = "#fff"; c.setLineDash([6, 4]); c.beginPath(); c.arc(px, py + 4, 27, 0, 7); c.stroke(); c.setLineDash([]); }
  if (ui.targetId === u.id) { c.lineWidth = 4; c.strokeStyle = "#ff2d20"; c.beginPath(); c.arc(px, py + 2, 29, 0, 7); c.stroke(); }
  const flash = u.flash > 0;
  // body by silhouette
  c.fillStyle = flash ? "#ffffff" : u.color;
  c.beginPath(); c.moveTo(px - 14, py + 24 + bob); c.lineTo(px - 9, py - 2 + bob); c.lineTo(px + 9, py - 2 + bob); c.lineTo(px + 14, py + 24 + bob); c.closePath(); c.fill();
  c.fillStyle = flash ? "#ffe9e9" : u.dark; c.fillRect(px - 14, py + 14 + bob, 28, 6);
  // head + headgear per class
  c.fillStyle = "#f2c79b"; c.beginPath(); c.arc(px, py - 12 + bob, 10, 0, 7); c.fill();
  c.fillStyle = u.dark;
  if (u.kind === "pendekar") { c.beginPath(); c.arc(px, py - 15 + bob, 11, Math.PI, 0); c.fill(); c.fillRect(px - 12, py - 16 + bob, 24, 4); }
  else if (u.kind === "pemanah" || u.kind === "kabut") { c.beginPath(); c.moveTo(px - 11, py - 14 + bob); c.lineTo(px, py - 30 + bob); c.lineTo(px + 11, py - 14 + bob); c.closePath(); c.fill(); }
  else if (u.kind === "tabib") { c.fillRect(px - 10, py - 24 + bob, 20, 8); c.fillStyle = "#fff"; c.fillRect(px - 2, py - 23 + bob, 4, 6); c.fillRect(px - 4, py - 21 + bob, 8, 3); }
  else if (u.kind === "kentongan") { c.beginPath(); c.arc(px, py - 20 + bob, 9, 0, 7); c.fill(); c.fillStyle = "#ffd34d"; c.beginPath(); c.arc(px, py - 20 + bob, 4, 0, 7); c.fill(); }
  else if (u.kind === "boss") { c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * (Math.PI * 2 / 5); c.lineTo(px + Math.cos(a) * 13, py - 18 + bob + Math.sin(a) * 10); } c.closePath(); c.fill(); }
  else { c.beginPath(); c.arc(px, py - 14 + bob, 11, Math.PI, 0); c.fill(); }
  // weapon / tool
  c.strokeStyle = "#3a2c1c"; c.lineWidth = 3.5; c.lineCap = "round";
  if (u.kind === "pendekar" || u.kind === "pisau") { c.beginPath(); c.moveTo(px + 12, py + 8 + bob); c.lineTo(px + 24, py - 12 + bob); c.stroke();
    c.strokeStyle = "#dfe7ee"; c.lineWidth = 3; c.beginPath(); c.moveTo(px + 17, py - 1 + bob); c.lineTo(px + 25, py - 14 + bob); c.stroke(); }
  else if (u.kind === "pemanah" || u.kind === "kabut") { c.strokeStyle = "#6e4f22"; c.beginPath(); c.arc(px + 15, py + 2 + bob, 15, -1.2, 1.2); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px + 20, py - 12 + bob); c.lineTo(px + 20, py + 16 + bob); c.stroke(); }
  else if (u.kind === "tabib") { c.strokeStyle = "#2e7d4f"; c.beginPath(); c.moveTo(px + 12, py + 14 + bob); c.lineTo(px + 20, py - 8 + bob); c.stroke();
    c.fillStyle = "#57c96b"; c.beginPath(); c.ellipse(px + 21, py - 11 + bob, 7, 4, -0.6, 0, 7); c.fill(); }
  else if (u.kind === "kentongan") { c.fillStyle = "#a67c4a"; rr(c, px + 10, py - 4 + bob, 12, 24, 5); c.fill(); c.strokeStyle = "#5a3a1a"; c.lineWidth = 2; c.stroke(); }
  else if (u.kind === "obor") { c.beginPath(); c.moveTo(px + 13, py + 12 + bob); c.lineTo(px + 18, py - 8 + bob); c.stroke();
    c.fillStyle = "#ff8c2e"; c.beginPath(); c.ellipse(px + 19, py - 15 + bob, 7, 11 + Math.sin(t / 90) * 2, 0, 0, 7); c.fill();
    c.fillStyle = "#ffd34d"; c.beginPath(); c.ellipse(px + 19, py - 13 + bob, 3.5, 6, 0, 0, 7); c.fill(); }
  else if (u.kind === "boss") { c.strokeStyle = "#c9a7eb"; c.beginPath(); c.moveTo(px + 13, py + 16 + bob); c.lineTo(px + 20, py - 18 + bob); c.stroke();
    c.fillStyle = "#c9a7eb"; c.beginPath(); c.arc(px + 20, py - 20 + bob, 5, 0, 7); c.fill(); }
  // role icon badge
  c.fillStyle = u.side === "hero" ? "#145c33" : "#7c1d16"; c.beginPath(); c.arc(px - 19, py - 20 + bob, 10, 0, 7); c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = 1.6; c.stroke();
  text(c, u.icon, px - 19, py - 19 + bob, 12, "#fff", true, "center");
  if (u.poison > 0) text(c, "☠", px + 20, py - 22 + bob, 14, "#57c96b", true, "center");
  if (u.buffMove || u.buffDmg) text(c, "♪+", px + 18, py - 22 + bob, 13, "#e8b64c", true, "center");
  c.restore();
  // HP bar + number
  const bw = 46, bx = px - bw / 2, by = py + 26;
  c.fillStyle = "rgba(0,0,0,0.65)"; rr(c, bx - 1, by - 1, bw + 2, 11, 3); c.fill();
  c.fillStyle = u.hp / u.maxHp > 0.45 ? "#57c96b" : u.hp / u.maxHp > 0.22 ? "#e8b64c" : "#e84034";
  rr(c, bx, by, bw * Math.max(0, u.hp / u.maxHp), 9, 3); c.fill();
  text(c, `${Math.max(0, u.hp)}/${u.maxHp}`, px, by + 5, 10, "#fff", true, "center");
}
export function drawGame(c, state, ui, t) {
  const grad = c.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, "#f7c873"); grad.addColorStop(0.35, "#dce8c8"); grad.addColorStop(1, "#274434");
  c.fillStyle = grad; c.fillRect(0, 0, VIEW.w, VIEW.h);
  // header: title + turn order
  c.fillStyle = "rgba(23,37,28,0.92)"; c.fillRect(0, 0, VIEW.w, 76);
  text(c, "🌅 BENTENG BAMBU", 20, 24, 27, "#ffd34d", true);
  text(c, `${state.map.name} · Giliran ${state.turn} · ${state.phase === "hero" ? "FASE KAWAN" : "FASE MUSUH"}`, 20, 55, 15, "#f6ecd2", true);
  text(c, "URUTAN GILIRAN →", 430, 16, 12, "#cfe3d2", true);
  const order = state.units.filter(u => u.alive).slice().sort((a, b) => b.speed - a.speed || a.id - b.id);
  order.forEach((u, i) => {
    const x = 430 + i * 62, y = 30;
    c.fillStyle = u.side === "hero" ? "#1f8a4c" : "#8c2b21"; rr(c, x, y, 56, 40, 8); c.fill();
    if (ui.selectedId === u.id) { c.strokeStyle = "#ffd34d"; c.lineWidth = 3; rr(c, x, y, 56, 40, 8); c.stroke(); }
    if (u.side === "hero" && u.acted) { c.fillStyle = "rgba(0,0,0,0.45)"; rr(c, x, y, 56, 40, 8); c.fill(); }
    text(c, u.icon, x + 14, y + 20, 17, "#fff", true, "center");
    text(c, String(u.hp), x + 38, y + 14, 13, "#fff", true, "center");
    text(c, "⚡" + u.speed, x + 38, y + 30, 11, "#ffe9a8", true, "center");
  });
  text(c, `Gerbang ♥ ${Math.max(0, state.gateHp)}/${state.map.gateHp}`, 1256, 24, 17, state.gateHp <= 12 ? "#ff8a7a" : "#ffd34d", true, "right");
  text(c, `Musuh tersisa ${state.units.filter(u => u.alive && u.side === "foe").length}`, 1256, 52, 14, "#f6ecd2", false, "right");
  drawTerrain(c, state, t);
  // overlays: blue move, red attack (never hide board: translucent + border)
  if (ui.moveTiles) for (const tile of ui.moveTiles.values()) {
    const px = GRID.x + tile.x * GRID.tile, py = GRID.y + tile.y * GRID.tile;
    c.fillStyle = COLORS.move; rr(c, px + 3, py + 3, GRID.tile - 6, GRID.tile - 6, 8); c.fill();
    c.strokeStyle = "rgba(190,225,255,0.95)"; c.lineWidth = 2; rr(c, px + 3, py + 3, GRID.tile - 6, GRID.tile - 6, 8); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.9)"; c.beginPath(); c.arc(px + GRID.tile / 2, py + GRID.tile / 2, 4, 0, 7); c.fill();
  }
  if (ui.attackTiles) for (const tile of ui.attackTiles) {
    const px = GRID.x + tile.x * GRID.tile, py = GRID.y + tile.y * GRID.tile;
    const foeThere = state.units.some(u => u.alive && u.side === "foe" && u.x === tile.x && u.y === tile.y);
    c.fillStyle = foeThere ? COLORS.attack : "rgba(232,64,52,0.30)";
    rr(c, px + 3, py + 3, GRID.tile - 6, GRID.tile - 6, 8); c.fill();
    c.strokeStyle = foeThere ? "#ff2d20" : "rgba(255,120,110,0.55)"; c.lineWidth = foeThere ? 3 : 1.5;
    rr(c, px + 3, py + 3, GRID.tile - 6, GRID.tile - 6, 8); c.stroke();
    if (foeThere) text(c, "◎", px + GRID.tile - 13, py + 13, 17, "#fff", true, "center");
  }
  if (ui.skillTiles) for (const tile of ui.skillTiles) {
    const px = GRID.x + tile.x * GRID.tile, py = GRID.y + tile.y * GRID.tile;
    c.fillStyle = "rgba(232,182,76,0.45)"; rr(c, px + 3, py + 3, GRID.tile - 6, GRID.tile - 6, 8); c.fill();
    c.strokeStyle = "#ffd34d"; c.lineWidth = 2.5; rr(c, px + 3, py + 3, GRID.tile - 6, GRID.tile - 6, 8); c.stroke();
  }
  // cursor
  const cx = GRID.x + ui.cursor.x * GRID.tile, cy = GRID.y + ui.cursor.y * GRID.tile;
  c.strokeStyle = "#ffffff"; c.lineWidth = 3; rr(c, cx + 1, cy + 1, GRID.tile - 2, GRID.tile - 2, 6); c.stroke();
  for (const u of state.units) drawUnit(c, u, state, ui, t);
  // drifting fog bands
  c.fillStyle = COLORS.fog;
  for (let i = 0; i < 3; i++) { const fx = ((t / 90 + i * 330) % 1100) - 200; c.beginPath(); c.ellipse(fx, 170 + i * 180, 260, 26, 0, 0, 7); c.fill(); }
  // floating combat text
  for (const f of state.fx) { const { px, py } = tileCenter(f.x, f.y);
    text(c, f.text, px, py - 34 - f.t * 34, 19, f.color, true, "center"); }
  drawPanel(c, state, ui);
  // bottom hint + last log line
  c.fillStyle = "rgba(23,37,28,0.92)"; c.fillRect(0, 652, VIEW.w, 68);
  text(c, "Klik unit → tile BIRU = gerak · musuh MERAH = serang (ramalan dulu, klik lagi/⚔ untuk konfirmasi) · Tab ganti unit · Spasi akhiri giliran · Esc batal", 20, 672, 14.5, "#f6ecd2");
  text(c, state.log[state.log.length - 1] || "", 20, 698, 14.5, "#ffd34d", true);
  if (state.over) drawEnd(c, state);
}
function drawPanel(c, state, ui) {
  c.fillStyle = "rgba(246,236,210,0.97)"; rr(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14); c.fill();
  c.strokeStyle = "#8a6a35"; c.lineWidth = 3; rr(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14); c.stroke();
  const x = PANEL.x + 16; let y = PANEL.y + 24;
  text(c, "🎯 OBJEKTIF", x, y, 16, "#145c33", true); y += 22;
  wrap(c, state.map.objective, x, y, 440, 15, COLORS.ink); y += 38;
  c.fillStyle = "#e2d3a8"; rr(c, x, y, 440, 30, 8); c.fill();
  text(c, `♥ Gerbang ${Math.max(0, state.gateHp)}/${state.map.gateHp}    ⚔ Musuh ${state.units.filter(u => u.alive && u.side === "foe").length}    👥 Kawan ${state.units.filter(u => u.alive && u.side === "hero").length}/4`, x + 12, y + 16, 15, COLORS.ink, true);
  y += 46;
  const sel = state.units.find(u => u.id === ui.selectedId);
  const target = state.units.find(u => u.id === ui.targetId);
  if (sel) {
    c.fillStyle = sel.color; rr(c, x, y, 440, 34, 8); c.fill();
    text(c, `${sel.icon} ${sel.name}`, x + 12, y + 18, 18, "#fff", true);
    text(c, `HP ${Math.max(0, sel.hp)}/${sel.maxHp}`, x + 428, y + 18, 16, "#fff", true, "right"); y += 46;
    text(c, `Gerak ${sel.move + sel.buffMove} · Range ${sel.minR}-${sel.maxR} · Damage ${sel.dmg + sel.buffDmg} · ⚡${sel.speed}${sel.moved ? " · sudah gerak" : ""}${sel.acted ? " · SELESAI" : ""}`, x, y, 14.5, COLORS.ink, true); y += 20;
    wrap(c, sel.desc, x, y, 440, 13.5, "#44503f"); y += 24;
    if (sel.skill) { text(c, `✦ ${sel.skill}${sel.cd ? ` (cooldown ${sel.cd})` : " — SIAP"}: ${sel.skillDesc}`, x, y, 13, "#5e2b78", true); y += 20; }
  } else { text(c, "Pilih unit kawan (klik / Tab / 1-4).", x, y + 8, 15, COLORS.ink, true); y += 40; }
  // forecast box — the decision moment
  if (sel && target) {
    const f = forecast(state, sel, target);
    c.fillStyle = "#7c1d16"; rr(c, x, y, 440, 78, 10); c.fill();
    text(c, `RAMALAN: ${sel.name} → ${target.name}`, x + 12, y + 17, 15, "#ffd34d", true);
    text(c, `Damage ${f.dmg} · Kena ${f.hit}% · HP ${Math.max(0, target.hp)}→${Math.max(0, target.hp - f.dmg)}${f.lethal ? " ☠ TUMBANG!" : ""}`, x + 12, y + 40, 16, "#fff", true);
    text(c, `${f.note}${f.counter ? ` · Counterattack musuh ${f.counter}` : " · Tanpa counterattack"}`, x + 12, y + 62, 13.5, "#ffd9d2");
    y += 86;
  } else {
    c.fillStyle = "#efe3c2"; rr(c, x, y, 440, 62, 10); c.fill();
    const terr = TERRAIN[terrainAt(state.map, ui.cursor.x, ui.cursor.y)];
    text(c, `Tile kursor: ${terr.name} — ${terr.desc}`, x + 12, y + 18, 14, COLORS.ink, true);
    text(c, "Hutan=cover · Bukit=range pemanah · Sungai=lambat", x + 12, y + 42, 13, "#44503f");
    y += 72;
  }
  text(c, "📜 LOG PERTEMPURAN", x, y + 4, 14, "#145c33", true); y += 22;
  for (const line of state.log.slice(-2)) { y = wrap(c, "• " + line, x, y, 440, 13, "#333d30") + 18; }
  for (const b of buttonLayout(state, ui)) {
    c.fillStyle = b.enabled ? (b.id === "end" ? "#145c33" : b.id === "attack" ? "#b02a20" : "#e8d9b0") : "#cfc4a4";
    rr(c, b.x, b.y, b.w, b.h, 9); c.fill();
    c.strokeStyle = "#8a6a35"; c.lineWidth = 2; rr(c, b.x, b.y, b.w, b.h, 9); c.stroke();
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.w > 300 ? 16 : 14.5, b.enabled && (b.id === "end" || b.id === "attack") ? "#fff" : COLORS.ink, true, "center");
  }
}
function wrap(c, s, x, y, maxW, size, color) {
  c.font = `${size}px system-ui, sans-serif`;
  const words = s.split(" "); let line = "", yy = y;
  for (const w of words) { if (c.measureText(line + w).width > maxW && line) { text(c, line, x, yy, size, color); yy += size + 4; line = ""; } line += w + " "; }
  if (line) text(c, line.trim(), x, yy, size, color);
  return yy;
}
function drawEnd(c, state) {
  c.fillStyle = "rgba(18,28,20,0.78)"; c.fillRect(0, 76, 768, 576);
  const win = state.over === "win";
  text(c, win ? "🏆 KAMPUNG SELAMAT!" : "🌫 GERBANG JEBOL…", 384, 240, 44, win ? "#ffd34d" : "#ff8a7a", true, "center");
  const stars = win ? (state.turn <= 6 && state.gateHp >= state.map.gateHp * 0.7 ? 3 : state.turn <= 9 ? 2 : 1) : 0;
  if (win) text(c, "★".repeat(stars) + "☆".repeat(3 - stars), 384, 292, 42, "#ffd34d", true, "center");
  text(c, `Giliran terpakai ${state.turn} · Unit selamat ${state.units.filter(u => u.alive && u.side === "hero").length}/4 · Gerbang ♥ ${Math.max(0, state.gateHp)}/${state.map.gateHp}`, 384, 340, 18, "#f6ecd2", true, "center");
  text(c, win ? (state.mapIndex < 2 ? "Klik ▶ MAP BERIKUTNYA di panel / tekan Enter" : "Semua map selesai — tekan R untuk main lagi dari Map 1") : "Tekan R untuk mencoba lagi map ini", 384, 382, 17, "#f6ecd2", false, "center");
  if (win && state.mapIndex < 2) { c.fillStyle = "#145c33"; rr(c, 234, 412, 300, 52, 10); c.fill(); text(c, "▶ MAP BERIKUTNYA", 384, 439, 20, "#fff", true, "center"); }
}
