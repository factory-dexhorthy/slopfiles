#!/usr/bin/env bash
# Regenerates plugins/rpi/skills/dexmode/SKILL.md from rpi's SKILL.md.
# dexmode has no references of its own: its $SKILLBASE points at the sibling rpi skill.
# Plugin installs drop symlinks, so don't symlink rpi's files in.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
skills="$root/plugins/rpi/skills"
mkdir -p "$skills/dexmode"
perl -pe '
  s/^name: rpi$/name: dexmode/;
  s/`\$rpi` in Codex, `\/rpi` in Claude Code/`\$dexmode` in Codex, `\/dexmode` in Claude Code/;
  s/^`\$SKILLBASE` means the directory containing this `SKILL.md`\.$/`\$SKILLBASE` means the `rpi` skill directory next to this one: `..\/rpi` relative to the directory containing this `SKILL.md`./;
' "$skills/rpi/SKILL.md" > "$skills/dexmode/SKILL.md"
grep -q '^name: dexmode$' "$skills/dexmode/SKILL.md"
grep -q 'means the `rpi` skill directory' "$skills/dexmode/SKILL.md"
