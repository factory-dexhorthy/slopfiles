#!/usr/bin/env bash
# Regenerates plugins/rpi/skills/dexmode/SKILL.md from rpi's SKILL.md.
# references/ and assets/ in dexmode are symlinks to rpi's, so only SKILL.md needs this.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
skills="$root/plugins/rpi/skills"
mkdir -p "$skills/dexmode"
perl -pe 's/^name: rpi$/name: dexmode/; s/`\$rpi` in Codex, `\/rpi` in Claude Code/`\$dexmode` in Codex, `\/dexmode` in Claude Code/' \
  "$skills/rpi/SKILL.md" > "$skills/dexmode/SKILL.md"
for dir in references assets; do
  [ -L "$skills/dexmode/$dir" ] || ln -s "../rpi/$dir" "$skills/dexmode/$dir"
done
