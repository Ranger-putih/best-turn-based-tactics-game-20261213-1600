// Unit classes: four village defenders vs the Fog Raiders. Distinct silhouettes per role.
export const HEROES = [
  { kind: "pendekar", name: "Pendekar Bambu", icon: "⚔", hp: 44, move: 4, minR: 1, maxR: 1, dmg: 13, speed: 8,
    color: "#1f8a4c", dark: "#145c33", skill: "Tebasan Melingkar", skillCd: 3,
    desc: "Melee, membalas serangan jarak dekat (counterattack).",
    skillDesc: "Serang semua musuh bersebelahan." },
  { kind: "pemanah", name: "Pemanah Aren", icon: "➶", hp: 32, move: 4, minR: 2, maxR: 3, dmg: 12, speed: 9,
    color: "#c97b1e", dark: "#8a5210", skill: "Hujan Anak Panah", skillCd: 3,
    desc: "Range 2-3 (tidak bisa jarak 1). Di bukit +1 range, +2 damage.",
    skillDesc: "Panah area 3x3 pada jarak 2-4." },
  { kind: "tabib", name: "Tabib Daun", icon: "✚", hp: 34, move: 4, minR: 1, maxR: 2, dmg: 7, speed: 7,
    color: "#2a9db8", dark: "#17677c", skill: "Ramuan Daun", skillCd: 2,
    desc: "Sembuhkan kawan (klik kawan) atau racuni musuh 2 giliran.",
    skillDesc: "Sembuh besar + bersih racun, jarak 0-2." },
  { kind: "kentongan", name: "Penabuh Kentongan", icon: "♩", hp: 36, move: 5, minR: 1, maxR: 1, dmg: 9, speed: 10,
    color: "#8e44ad", dark: "#5e2b78", skill: "Tabuh Penyemangat", skillCd: 3,
    desc: "Buff: kawan di sekitar +2 gerak giliran berikut.",
    skillDesc: "Semua kawan +2 gerak & +3 damage 1 giliran." },
];
export const ENEMIES = {
  pisau: { kind: "pisau", name: "Perampok Pisau", icon: "†", hp: 20, move: 4, minR: 1, maxR: 1, dmg: 6, speed: 7,
    color: "#5b6470", dark: "#333a44", desc: "Cepat, mengincar yang terlemah." },
  kabut: { kind: "kabut", name: "Pemanah Kabut", icon: "➶", hp: 16, move: 3, minR: 2, maxR: 3, dmg: 6, speed: 6,
    color: "#7a6a8f", dark: "#4c3f63", desc: "Menembak dari dalam kabut." },
  obor: { kind: "obor", name: "Pembawa Obor", icon: "♨", hp: 24, move: 4, minR: 1, maxR: 1, dmg: 6, speed: 5,
    color: "#b8431f", dark: "#742a10", desc: "Membakar gerbang: damage gerbang x2." },
  boss: { kind: "boss", name: "Juragan Kabut", icon: "♛", hp: 48, move: 3, minR: 1, maxR: 2, dmg: 10, speed: 6,
    color: "#2c2c3a", dark: "#14141f", desc: "Boss: serangan area kabut beracun." },
};
let nextId = 1;
export function makeUnit(template, side, x, y) {
  return { id: nextId++, kind: template.kind, name: template.name, icon: template.icon,
    side, x, y, hp: template.hp, maxHp: template.hp, move: template.move,
    minR: template.minR, maxR: template.maxR, dmg: template.dmg, speed: template.speed,
    color: template.color, dark: template.dark, desc: template.desc,
    skill: template.skill || null, skillDesc: template.skillDesc || "",
    skillCdMax: template.skillCd || 0, cd: 0, moved: false, acted: false,
    poison: 0, buffMove: 0, buffDmg: 0, alive: true, flash: 0, bobSeed: (x * 7 + y * 13) % 10 };
}
export function resetIds() { nextId = 1; }
