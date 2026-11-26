#!/usr/bin/env bash
set -Eeuo pipefail
HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
SRC="$HERE/imde-vidgen-v2.2"
[[ -s "$SRC/SKILL.md" ]] || { echo "Missing skill package: $SRC" >&2; exit 1; }
install_one() {
  local target="$1"
  mkdir -p "$(dirname "$target")"
  if [[ -e "$target" ]]; then
    local backup="${target}.backup.$(date +%Y%m%d-%H%M%S)"
    cp -a "$target" "$backup"
    echo "Backup: $backup"
    rm -rf "$target"
  fi
  mkdir -p "$target"
  cp -a "$SRC/." "$target/"
  echo "Installed: $target"
}
install_one "$HOME/.claude/skills/vidgen"
install_one "$HOME/.agents/skills/vidgen"
echo
echo "IMDE VIDGEN v2.2 installed."
echo "Claude Code: restart, then /vidgen <topic>"
echo "Codex: restart, then \$vidgen <topic> or use /skills."
echo "Local-first: no cloud generation or paid APIs are invoked by this skill."
