# CHANGES — Legendary Survival Overhaul (Aetas Ferrea fork)

This directory contains the complete modified source code of
**Legendary Survival Overhaul** for Minecraft **1.20.1**, version **1.20.1-2.4.2**,
as required by the GNU General Public License v3.0 (Section 5a: "Convey Modified
Source Versions").

- **Upstream project:** https://github.com/Alex-Hashtag/LegendarySurvivalOverhaul
  (Modrinth: https://modrinth.com/mod/legendary-survival-overhaul)
- **Upstream source state used:** commit `a51d8db^` on the `1.20.1` branch of
  `Alex-Hashtag/LegendarySurvivalOverhaul` — the exact source state of the
  official `legendarysurvivaloverhaul-1.20.1-2.4.2.jar` release (verified by
  comparing the full jar contents against this tree: all data/asset files match).
- **Patched build:** `local_patches/legendarysurvivaloverhaul-1.20.1-2.4.2.jar`
  (rebuilt with the notice/license files described below).
- **License of this fork:** GPL-3.0 (the upstream build's `META-INF/mods.toml`
  declares `license="GNU General Public License v3.1"`). See `LICENSE.txt`.

## Modifications from upstream (Aetas Ferrea modpack — BleckWolf25)

All modifications are datapack JSON value changes under
`src/generated/resources/data/minecraft/legendarysurvivaloverhaul/`. No Java
code, assets, or other resources were changed. The changes remove diamond
armor's special body-damage resistance and heat resistance so that diamond gear
no longer trivialises the modpack's hardcore survival balance.

### `body_damage/items/` — resistance values set to `0.0` (upstream: `0.1`)

| File            | Key                | Upstream | Aetas Ferrea |
|-----------------|--------------------|----------|--------------|
| `diamond_helmet.json`     | `head_resistance`  | `0.1`    | `0.0` |
| `diamond_chestplate.json` | `chest_resistance` | `0.1`    | `0.0` |
| `diamond_leggings.json`   | `legs_resistance`  | `0.1`    | `0.0` |
| `diamond_boots.json`      | `feet_resistance`  | `0.1`    | `0.0` |

### `temperature/items/` — heat resistance values set to `0.0`

| File            | Key               | Upstream | Aetas Ferrea |
|-----------------|-------------------|----------|--------------|
| `diamond_helmet.json`     | `heat_resistance` | `0.5`    | `0.0` |
| `diamond_chestplate.json` | `heat_resistance` | `1.5`    | `0.0` |
| `diamond_leggings.json`   | `heat_resistance` | `1.0`    | `0.0` |
| `diamond_boots.json`      | `heat_resistance` | `1.0`    | `0.0` |

### Distribution / packaging files added (do not affect gameplay)

- `LICENSE.txt` — GPL-3.0 full text with attribution notice (new; the upstream
  repo's Forge MDK notice is preserved verbatim as
  `LICENSE.forge-LGPL-2.1.txt`).
- `META-INF/mods.toml` inside the compiled jar — `license` field set to
  `GNU General Public License v3.0` and a header comment stating this is a
  modified build for the Aetas Ferrea modpack.
- `README.txt` inside the compiled jar root — modification and license notice.

## Rebuilding the jar

```bash
./gradlew build
# output: build/libs/legendarysurvivaloverhaul-1.20.1-2.4.2.jar
```

The compiled jar distributed with the modpack additionally contains
`LICENSE.txt` and `README.txt` in its root (see above).
