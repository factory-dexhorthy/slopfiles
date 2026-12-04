#!/usr/bin/env bash
# Regenerates the skill files that are copies of another skill. Plugin installs
# drop symlinks, so these are generated copies instead:
# - rpi/references/prose.md is the body of prose/SKILL.md, without its frontmatter.
# - dexmode/SKILL.md is rpi's SKILL.md under another name; its $SKILLBASE points
#   at the sibling rpi skill, so it has no references of its own.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
skills="$root/plugins/rpi/skills"

awk 'NR==1 && /^---$/ {fm=1; next} fm && /^---$/ {fm=0; skip=1; next} fm {next} skip && /^$/ {skip=0; next} {skip=0; print}' \
  "$skills/prose/SKILL.md" > "$skills/rpi/references/prose.md"

mkdir -p "$skills/dexmode"
perl -pe '
  s/^name: rpi$/name: dexmode/;
  s/`\$rpi` in Codex, `\/rpi` in Claude Code/`\$dexmode` in Codex, `\/dexmode` in Claude Code/;
  s/^`\$SKILLBASE` means the directory containing this `SKILL.md`\.$/`\$SKILLBASE` means the `rpi` skill directory next to this one: `..\/rpi` relative to the directory containing this `SKILL.md`./;
' "$skills/rpi/SKILL.md" > "$skills/dexmode/SKILL.md"
grep -q '^name: dexmode$' "$skills/dexmode/SKILL.md"
grep -q 'means the `rpi` skill directory' "$skills/dexmode/SKILL.md"
