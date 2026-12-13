// Benteng Bambu — dawn tactics at the village gate. All art is code-drawn.
export const VIEW = { w: 1280, h: 720 };
export const GRID = { cols: 12, rows: 9, tile: 62, x: 20, y: 86 };
export const PANEL = { x: 788, y: 86, w: 472, h: 556 };
export const COLORS = {
  ink: "#17251c", paper: "#f6ecd2", gold: "#e8b64c", leaf: "#2e7d4f",
  move: "rgba(56,140,255,0.38)", attack: "rgba(232,64,52,0.62)",
  heal: "rgba(64,205,120,0.60)", fog: "rgba(226,238,232,0.16)",
};
export const TERRAIN = {
  ".": { name: "Sawah", cost: 1, cover: 0, desc: "Terbuka, tanpa perlindungan" },
  F: { name: "Hutan aren", cost: 2, cover: 25, desc: "Cover: musuh -25% kena" },
  H: { name: "Bukit", cost: 2, cover: 10, desc: "High ground: +1 range & +2 damage pemanah" },
  "~": { name: "Sungai", cost: 3, cover: 0, desc: "Arus lambat: biaya gerak 3" },
  B: { name: "Pagar bambu", cost: 99, cover: 0, desc: "Penghalang, tidak bisa dilewati" },
  G: { name: "Gerbang kampung", cost: 99, cover: 0, desc: "Jaga gerbang ini tetap berdiri!" },
  j: { name: "Jembatan", cost: 1, cover: 0, desc: "Satu-satunya penyeberangan sungai" },
  b: { name: "Balai kampung", cost: 99, cover: 0, desc: "Balai yang harus dilindungi" },
};
export function tileCenter(x, y) {
  return { px: GRID.x + x * GRID.tile + GRID.tile / 2, py: GRID.y + y * GRID.tile + GRID.tile / 2 };
}
export function inGrid(x, y) { return x >= 0 && y >= 0 && x < GRID.cols && y < GRID.rows; }
export function manhattan(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
