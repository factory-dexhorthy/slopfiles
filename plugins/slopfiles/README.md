# slopfiles

General-purpose skills.

| Skill | What it does | Source |
| --- | --- | --- |
| `conjure-doc-mirror` | Publishes a Markdown doc as a Conjure site with shared, live comment threads in a side gutter. The agent reads the threads, edits the doc, and replies or resolves. | Hand-maintained in this repo. |
| `dr-showme` | `/dr-showme`: the rpi `show-me` skill for Droid's desktop and web chat, plus `<json-render>` charts, Mermaid swimlanes, and `<droid-visualization>` mockups. | Copied from `plugins/rpi/skills/rpi/references/show-me.md`, plus a chat section. |
| `eval-showme` | `/eval-showme`: lays out an eval case turn by turn (human message, the tool calls that matter, and the deterministic, state, and judge checks), or tells how a prompt reached its wording, line by line, with results per model before and after each line. | Hand-maintained in this repo. |

## conjure-doc-mirror

`scripts/site.mjs` builds the site, `scripts/review.js` is the comment layer, and `scripts/publish.sh` builds and deploys in one step. The first build installs `marked`, `mermaid` and `geist` into `~/.cache/conjure-doc-mirror`. Deploying needs the `conjure` CLI, logged in.

## Install

```bash
droid plugin marketplace add https://github.com/factory-dexhorthy/slopfiles
droid plugin install slopfiles@slopfiles --scope user
```
