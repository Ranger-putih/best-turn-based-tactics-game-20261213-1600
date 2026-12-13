# Benteng Bambu — Turn-Based Tactics

![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)
![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Ranger-putih/best-turn-based-tactics-game-20261213-1600/rank.svg)
![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Ranger-putih/best-turn-based-tactics-game-20261213-1600/reward.svg)

Entry for the [make.fun best turn-based tactics game bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).

Defend the bamboo village gate at foggy dawn from the Fog Raiders across
3 maps (gate → river bridge → village hall). Four defenders with distinct
roles — Pendekar Bambu (melee counterattack), Pemanah Aren (range 2–3, hill
bonus), Tabib Daun (heal + poison), Penabuh Kentongan (buff) — on a 12×9
grid where terrain matters: aren forest gives cover, hills extend archer
range, the river slows movement, and the bridge is a choke point.
Blue tiles = movement, red tiles = attack range, and every attack shows a
damage/hit/counterattack forecast before you confirm. Torch-bearers burn
the gate for double damage; Juragan Kabut splashes poison fog on map 3.
Win by defeating every raider before the gate falls; stars for speed,
survivors and gate health.

## Play

Static files, no network, desktop Chrome, keyboard + mouse:

```
node serve.ts        # then open http://localhost:8080
```

Click a unit → blue tile to move → red enemy to preview → click again (or
⚔ SERANG) to confirm. Tab cycles units, 1–4 select, Q skill, Space ends
the turn, Esc cancels, R restarts, arrows/WASD move the cursor.

## Layout

- `game/` — the playable game (`index.html` + ES modules in `game/src/`:
  config, units-data, maps, pathfind, combat, ai, render, input, audio,
  shots, main). All art is code-drawn canvas; all sound is synthesized.
- `screenshots/` — 4 real renders (`?shot=1..4` presets in `shots.json`).
- `main.ts` — Node 22 hand-in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`.
- `LICENSE` — MIT.
