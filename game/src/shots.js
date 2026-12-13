// Screenshot presets (?shot=1..4): real game states, arranged to show every system at once.
export function applyShot(state, ui, api) {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  const place = (unit, x, y, hp) => { unit.x = x; unit.y = y; if (hp) unit.hp = hp; };
  if (shot === "1") {
    // Cover: archer on the hill, blue move tiles + red attack tiles + damage forecast.
    state.turn = 3; state.gateHp = 42;
    const [pendekar, pemanah, tabib, kentongan, ...foes] = state.units;
    place(pendekar, 5, 3, 38); place(pemanah, 6, 0, 32); place(tabib, 4, 5, 27); place(kentongan, 5, 4, 36);
    kentongan.buffMove = 0; pemanah.buffDmg = 3; pemanah.buffMove = 2;
    place(foes[0], 8, 1, 14); place(foes[1], 9, 4, 20); place(foes[2], 10, 2, 16); place(foes[3], 9, 6, 24); place(foes[4], 7, 7, 15);
    state.log = ["Tabuh Penyemangat! Semua kawan +2 gerak, +3 damage.",
      "Pembawa Obor MEMBAKAR gerbang: -6 HP gerbang (42/48)",
      "Pemanah Aren di bukit: range 2-4, damage +2 (high ground)."];
    api.select(pemanah); ui.targetId = foes[0].id; ui.cursor = { x: 8, y: 1 };
    state.fx = [{ x: 8, y: 1, text: "◎ target", color: "#ffffff", t: 0.2 }];
  } else if (shot === "2") {
    // Bridge choke point: swordsman holds the crossing, counterattack forecast.
    api.startMap(1); state.turn = 4; state.gateHp = 36;
    const [pendekar, pemanah, tabib, kentongan, ...foes] = state.units;
    place(pendekar, 5, 4, 35); place(pemanah, 3, 3, 32); place(tabib, 3, 5, 24); place(kentongan, 4, 6, 36);
    place(foes[0], 6, 4, 13); place(foes[1], 7, 4, 24); place(foes[2], 10, 2, 16);
    place(foes[3], 10, 6, 11); place(foes[4], 8, 7, 20); place(foes[5], 9, 5, 19);
    foes[3].poison = 1;
    state.log = ["Racun daun: Pemanah Kabut -4 HP.",
      "Pendekar Bambu menahan jembatan — satu-satunya penyeberangan!",
      "Klik musuh merah: ramalan damage + counterattack sebelum konfirmasi."];
    api.select(pendekar); ui.targetId = foes[0].id; ui.cursor = { x: 6, y: 4 };
  } else if (shot === "3") {
    // Boss map: archer skill area (gold tiles) aimed at Juragan Kabut's guard.
    api.startMap(2); state.turn = 5; state.gateHp = 46;
    const [pendekar, pemanah, tabib, kentongan, ...foes] = state.units;
    place(pendekar, 6, 5, 30); place(pemanah, 6, 2, 25); place(tabib, 4, 6, 34); place(kentongan, 5, 4, 31);
    place(foes[0], 8, 3, 14); place(foes[1], 10, 2, 16); place(foes[2], 9, 4, 42);
    place(foes[3], 8, 6, 24); place(foes[4], 7, 7, 9); place(foes[5], 10, 6, 16);
    state.log = ["Juragan Kabut menyemburkan kabut beracun!",
      "Hujan Anak Panah: klik tile emas, area 3x3 kena semua.",
      "Hutan aren = cover -25% kena. Sungai = gerak lambat."];
    api.select(pemanah); ui.skillMode = true; api.refreshOverlays(); ui.cursor = { x: 8, y: 3 };
  } else if (shot === "4") {
    // Victory: stars, turns used, survivors, gate health, next-map button.
    state.turn = 6; state.gateHp = 44;
    const heroes = state.units.filter(u => u.side === "hero");
    heroes.forEach((h, i) => { h.hp = [38, 32, 26, 36][i]; h.acted = true; });
    for (const f of state.units.filter(u => u.side === "foe")) { f.alive = false; f.hp = 0; }
    state.log = ["Juragan gerombolan tumbang!", "Semua musuh tumbang — kampung selamat!"];
    state.over = "win"; ui.moveTiles = ui.attackTiles = ui.skillTiles = null; ui.targetId = null;
  }
}
