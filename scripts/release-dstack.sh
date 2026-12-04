#!/usr/bin/env bash
# Publishes a release of the dstack plugin to github.com/factory-dexhorthy/dstack.
# dstack = rpi + dexmode + prose + dr-showme + eval-showme, built from this repo's main.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
dstack="${DSTACK_DIR:-$HOME/repos/dstack}"
remote="https://github.com/factory-dexhorthy/dstack.git"

cd "$root"
git fetch -q origin main
[ -z "$(git status --porcelain)" ] || { echo "slopfiles has uncommitted changes" >&2; exit 1; }
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || { echo "slopfiles HEAD is not origin/main; push first" >&2; exit 1; }
scripts/sync-skills.sh
[ -z "$(git status --porcelain)" ] || { echo "generated skill files are stale; commit what scripts/sync-skills.sh wrote" >&2; exit 1; }

[ -d "$dstack/.git" ] || git clone -q "$remote" "$dstack"
git -C "$dstack" pull -q --ff-only 2>/dev/null || true

build="$(mktemp -d)"
trap 'rm -rf "$build"' EXIT
cp -R release/dstack/. "$build/"
out="$build/plugins/dstack"
mkdir -p "$out/skills"
cp -R plugins/rpi/agents "$out/"
cp plugins/rpi/LICENSE "$out/"
cp -R plugins/rpi/skills/rpi plugins/rpi/skills/dexmode plugins/rpi/skills/prose "$out/skills/"
cp -R plugins/slopfiles/skills/dr-showme plugins/slopfiles/skills/eval-showme "$out/skills/"
rsync -a --delete --exclude .git "$build/" "$dstack/"

sha="$(git rev-parse --short HEAD)"
cd "$dstack"
git add -A
if git diff --cached --quiet; then
  echo "dstack is already up to date with slopfiles $sha"
  exit 0
fi
git commit -q -F - <<MSG
Release from slopfiles $sha

Co-authored-by: factory-droid[bot] <138933559+factory-droid[bot]@users.noreply.github.com>
MSG
git push -q -u origin HEAD:main
echo "Released slopfiles $sha to dstack: $(git rev-parse --short HEAD)"
