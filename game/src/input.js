// Mouse + keyboard: click tiles/buttons, arrows/WASD cursor, Tab cycle, Space end turn.
import { GRID } from "./config.js";
export function bindInput(canvas, state, ui, actions) {
  function toCanvas(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
  }
  canvas.addEventListener("pointermove", e => {
    const p = toCanvas(e);
    const gx = Math.floor((p.x - GRID.x) / GRID.tile), gy = Math.floor((p.y - GRID.y) / GRID.tile);
    if (gx >= 0 && gy >= 0 && gx < GRID.cols && gy < GRID.rows) ui.cursor = { x: gx, y: gy };
  });
  canvas.addEventListener("pointerdown", e => {
    const p = toCanvas(e);
    for (const b of actions.buttonLayout(state, ui)) {
      if (b.enabled && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { actions.pressButton(b.id); return; }
    }
    const gx = Math.floor((p.x - GRID.x) / GRID.tile), gy = Math.floor((p.y - GRID.y) / GRID.tile);
    if (gx >= 0 && gy >= 0 && gx < GRID.cols && gy < GRID.rows) actions.clickTile(gx, gy);
    else if (state.over === "win" && state.mapIndex < 2 && p.x >= 234 && p.x <= 534 && p.y >= 412 && p.y <= 464) actions.clickTile(0, 0);
  });
  window.addEventListener("keydown", e => {
    const k = e.key;
    const moves = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
    if (moves[k]) { e.preventDefault();
      ui.cursor = { x: Math.max(0, Math.min(GRID.cols - 1, ui.cursor.x + moves[k][0])),
                    y: Math.max(0, Math.min(GRID.rows - 1, ui.cursor.y + moves[k][1])) };
      return;
    }
    if (["Tab", " ", "Enter", "Escape"].includes(k)) e.preventDefault();
    actions.keyAction(k);
  });
}
