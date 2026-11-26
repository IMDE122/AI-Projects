#!/usr/bin/env bash
set -euo pipefail

SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_SRC="$SOURCE_DIR/imde-vidgen-v3.0"
STAMP="$(date +%Y%m%d-%H%M%S)"

install_one() {
  local target="$1"
  local backup_root="$2"
  mkdir -p "$(dirname "$target")" "$backup_root"
  if [ -e "$target" ]; then
    local backup="$backup_root/vidgen.backup.$STAMP"
    echo "Backing up $target -> $backup"
    mv "$target" "$backup"
  fi
  echo "Installing $target"
  cp -a "$SKILL_SRC" "$target"
}

if [ ! -f "$SKILL_SRC/SKILL.md" ]; then
  echo "ERROR: Missing skill source: $SKILL_SRC/SKILL.md" >&2
  exit 1
fi

install_one "$HOME/.claude/skills/vidgen" "$HOME/.claude/skill-backups"
install_one "$HOME/.agents/skills/vidgen" "$HOME/.agents/skill-backups"

echo
echo "IMDE VIDGEN v3.0 installed."
echo "Backups are outside skill discovery folders."
echo "No models, TTS engines, fonts, or dependencies were installed."
echo "Restart Claude Code before testing /vidgen."
