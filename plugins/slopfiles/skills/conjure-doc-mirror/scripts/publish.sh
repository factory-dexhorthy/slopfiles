#!/bin/sh
# Usage: publish.sh <site-slug> <doc.md> [site.mjs flags...]
# Builds the mirror into a temp folder and deploys it to Conjure. Prints the version and URL.
set -e
[ $# -ge 2 ] || { echo "Usage: publish.sh <site-slug> <doc.md> [site.mjs flags...]" >&2; exit 2; }
slug=$1; shift
md=$1; shift
out="${TMPDIR:-/tmp}/conjure-doc-mirror/$slug"
# The shared comment store adapter is local to this machine, not part of the skill.
store="${XDG_CACHE_HOME:-$HOME/.cache}/conjure-doc-mirror/store.js"
[ -f "$store" ] && set -- "$@" --store "$store"
node "$(dirname "$0")/site.mjs" "$md" "$out" "$@" >/dev/null
conjure deploy "$out" --site "$slug" --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log("conjure v"+j.seq,j.url)})'
