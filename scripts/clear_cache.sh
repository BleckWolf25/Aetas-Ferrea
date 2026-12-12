#!/usr/bin/env bash
set -euo pipefail

# Bash cleanup script — moves common caches/logs/saves to Trash.
# Tries `gio trash`, `trash-put`, `gvfs-trash`, then falls back to moving to
# $HOME/.local/share/Trash/files when other methods are unavailable.
# Run:
#   bash scripts/clear_cache.sh

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

targets=(
  "screenshots"
  "saves"
  "packwiz_install"
  "moonlight-global-datapacks"
  "modernfix"
  "mod_data"
  "moddata"
  "logs"
  "fancymenu_data"
  "mods/.connector"
  "datapacks"
  "crash-reports"
  "configureddefaults"
  "caxton_cache"
  ".mixin.out"
  "blueprints"
  "caxton_impl.dll"
  "fabricloader.log"
  "usercache.json"
  "usernamecache.json"
  "e4mc"
)

trash_it() {
  local path="$1"
  if [ ! -e "$path" ]; then
    echo "Not found: $path"
    return
  fi
  echo "Trashing: $path"
  if command -v gio >/dev/null 2>&1; then
    gio trash "$path"
  elif command -v trash-put >/dev/null 2>&1; then
    trash-put "$path"
  elif command -v gvfs-trash >/dev/null 2>&1; then
    gvfs-trash "$path"
  else
    TRASHDIR="$HOME/.local/share/Trash/files"
    mkdir -p "$TRASHDIR"
    mv -T "$path" "$TRASHDIR/$(basename "$path")_$(date +%s)"
  fi
}

for t in "${targets[@]}"; do
  rel="${t#/}"
  p="$ROOT/$rel"
  if [ -e "$p" ]; then
    trash_it "$p"
  fi
done

# Find and trash all .log files under root
while IFS= read -r -d '' f; do
  trash_it "$f"
done < <(find "$ROOT" -type f -name '*.log' -print0)

echo "Done."
