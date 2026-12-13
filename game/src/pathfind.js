// Movement: Dijkstra over terrain costs. River is slow, fence/gate/hall block.
import { GRID, TERRAIN, inGrid } from "./config.js";
import { terrainAt } from "./maps.js";
export function passable(map, x, y) {
  return inGrid(x, y) && TERRAIN[terrainAt(map, x, y)].cost < 99;
}
export function reachableTiles(state, unit) {
  const budget = unit.move + unit.buffMove;
  const dist = new Map(), prev = new Map(), key = (x, y) => x + "," + y;
  const occupied = new Set(state.units.filter(u => u.alive && u !== unit).map(u => key(u.x, u.y)));
  dist.set(key(unit.x, unit.y), 0);
  const queue = [{ x: unit.x, y: unit.y, d: 0 }];
  while (queue.length) {
    queue.sort((a, b) => a.d - b.d);
    const cur = queue.shift();
    if (cur.d > dist.get(key(cur.x, cur.y))) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!passable(state.map, nx, ny) || occupied.has(key(nx, ny))) continue;
      const nd = cur.d + TERRAIN[terrainAt(state.map, nx, ny)].cost;
      if (nd <= budget && nd < (dist.get(key(nx, ny)) ?? 1e9)) {
        dist.set(key(nx, ny), nd); prev.set(key(nx, ny), cur);
        queue.push({ x: nx, y: ny, d: nd });
      }
    }
  }
  dist.delete(key(unit.x, unit.y));
  return { dist, prev, key };
}
export function pathTo(reach, x, y) {
  const path = []; let cur = { x, y };
  while (cur) { path.unshift(cur); cur = reach.prev.get(reach.key(cur.x, cur.y)); }
  return path;
}
export function attackTiles(state, unit) {
  // Red overlay: every tile inside weapon range (hill extends an archer).
  const maxR = unit.maxR + (unit.kind === "pemanah" && terrainAt(state.map, unit.x, unit.y) === "H" ? 1 : 0);
  const tiles = [];
  for (let y = 0; y < GRID.rows; y++) for (let x = 0; x < GRID.cols; x++) {
    const d = Math.abs(x - unit.x) + Math.abs(y - unit.y);
    if (d >= unit.minR && d <= maxR) tiles.push({ x, y });
  }
  return tiles;
}
export function effectiveRange(state, unit) {
  const hill = unit.kind === "pemanah" && terrainAt(state.map, unit.x, unit.y) === "H";
  return { minR: unit.minR, maxR: unit.maxR + (hill ? 1 : 0), hill };
}
