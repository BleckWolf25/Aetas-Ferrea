# 🛠️ Aetas Ferrea - Local Mod Patches

This directory contains mod `.jar` files that have been manually modified or are under restrictive licenses (e.g., ARR) that prevent them from being safely tracked in the main public repository.

## 📦 Patched Mods

### 1. Medieval Paintings (`medieval_paintings-1.20-7.0.jar`)
- **Reason:** Broken language file.
- **Modification:** Fixed `assets/medieval_paintings/lang/en_us.json` by adding missing curly braces and correcting duplicate keys.

### 2. Legendary Survival Overhaul (`legendarysurvivaloverhaul-1.20.1-2.4.2.jar`) — **GPL-3.0**
- **Reason:** Core mechanic overrides.
- **Modification:** Diamond armor no longer grants body-damage resistance (`*_resistance` 0.1 → 0.0) or heat resistance (`heat_resistance` 0.5/1.0/1.5 → 0.0). No Java code changes.
- **License compliance:** Distributed under GPL-3.0 (the upstream build's `mods.toml` declares GPLv3). The jar root contains the full `LICENSE.txt` (GPL-3.0 + attribution) and a `README.txt` modification notice, and `META-INF/mods.toml` carries the license field and fork notice.
- **Complete modified source (GPLv3 §5a):** [`legendary-survival-overhaul/`](legendary-survival-overhaul/) — upstream source state of the official 1.20.1-2.4.2 jar plus the modifications above; see [`legendary-survival-overhaul/CHANGES.md`](legendary-survival-overhaul/CHANGES.md).
- **Republished copy:** `overrides/mods/legendarysurvivaloverhaul-1.20.1-2.4.2.jar` (sha256 `4c9794cdeaa06092140c629322c445076bdcefac8e95307c512f18de08fc217c`) for the Modrinth pack export.

## 🚫 Removed from distribution (All Rights Reserved)

The following were removed from this repository and from the pack's overrides because their licenses do not permit redistribution. They must be installed as external dependencies instead:

- **Shield Overhaul** (`shield_overhaul-2.0.2-FORGE.jar`) — available on Modrinth: https://modrinth.com/mod/shield-overhaul (referenced as a standard Modrinth dependency in the pack manifest).
- **Patrix 32x WoolFix patches** (`Patrix_32x_basic_WoolFix.zip`, `Patrix_32x_addon_WoolFix.zip`) — ⚠️ **not on Modrinth**; the base pack is (https://modrinth.com/resourcepack/patrix-32x), but these community patches have no Modrinth project and no redistribution license. Do not re-add them to overrides without the author's permission.

---

**Note to Contributors:** Do not remove these files or update them via packwiz without verifying the local changes first.
