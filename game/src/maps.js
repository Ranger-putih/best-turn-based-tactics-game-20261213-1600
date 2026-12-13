// Three linked maps: gate -> river bridge -> village hall. Terrain changes the plan.
export const MAPS = [
  { name: "Map 1 · Gerbang Bambu", gateHp: 48,
    objective: "Kalahkan semua Perampok Kabut. Gerbang (G) tidak boleh jebol!",
    rows: [
      "FF....H...F.",
      "F..~~...H...",
      "...~~..F....",
      ".H.~~....F..",
      "BBBG..~~....",
      "BBB...~~.F..",
      "...F.~~.....",
      ".F...~~..H..",
      "FF...~~...F.",
    ],
    heroes: [[2, 3], [3, 5], [2, 6], [5, 4]],
    foes: [["pisau", 9, 3], ["pisau", 10, 5], ["kabut", 11, 4], ["obor", 10, 7], ["pisau", 8, 1]] },
  { name: "Map 2 · Jembatan Sungai", gateHp: 56,
    objective: "Tahan jembatan! Obor membakar gerbang dua kali lipat.",
    rows: [
      "FF..~~..H.F.",
      "F...~~......",
      ".H..~~..F...",
      "....jj......",
      "BBBGjj..F...",
      "BBB.~~......",
      "..F.~~..H...",
      ".F..~~......",
      "FF..~~...F..",
    ],
    heroes: [[3, 3], [3, 5], [2, 6], [5, 4]],
    foes: [["pisau", 8, 3], ["obor", 9, 4], ["kabut", 11, 2], ["kabut", 11, 6], ["pisau", 9, 7], ["obor", 10, 5]] },
  { name: "Map 3 · Halaman Balai", gateHp: 52,
    objective: "Juragan Kabut datang! Kalahkan boss & gerombolannya, jaga balai.",
    rows: [
      "FF...H....F.",
      "F..F....H...",
      "...~~.......",
      ".H.~~..F....",
      "BBBbbb~~....",
      "BBB...~~.F..",
      "..F..~~.....",
      ".F.H.~~..H..",
      "FF...~~...F.",
    ],
    heroes: [[2, 3], [3, 5], [2, 6], [6, 3]],
    foes: [["pisau", 9, 2], ["kabut", 11, 3], ["boss", 10, 4], ["obor", 9, 6], ["pisau", 8, 7], ["kabut", 11, 6]] },
];
export function terrainAt(map, x, y) { return map.rows[y][x]; }
export function gateTiles(map) {
  const out = [];
  map.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === "G" || c === "b") out.push({ x, y }); }));
  return out;
}
