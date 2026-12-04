# slopfiles

Dex's personal Droid plugins.

| Plugin | What it is |
| --- | --- |
| [`slopfiles`](plugins/slopfiles/README.md) | General-purpose skills, hand-maintained here. |
| [`rpi`](plugins/rpi) | Fork of the `rpi` plugin from [humanlayer/skills](https://github.com/humanlayer/skills) (MIT), customized here. |

```bash
droid plugin marketplace add https://github.com/factory-dexhorthy/slopfiles
droid plugin install slopfiles@slopfiles --scope user
droid plugin install rpi@slopfiles --scope user
```

## Releasing dstack

[factory-dexhorthy/dstack](https://github.com/factory-dexhorthy/dstack) is the public release: one `dstack` plugin with `rpi`, `dexmode`, `dr-showme`, and `eval-showme`. Its marketplace, plugin manifest, and README live in `release/dstack/`. To publish main:

```bash
scripts/release-dstack.sh
```

`dexmode` is `rpi` under another name. After editing `plugins/rpi/skills/rpi/SKILL.md`, run `scripts/sync-dexmode.sh` and commit the regenerated `dexmode/SKILL.md`. The release script refuses to publish a stale one.

## rpi fork

Copied verbatim from humanlayer/skills at commit `4d69d20` (rpi 1.1.0), then edited here. Each implementer file exists twice: `plugins/rpi/agents/outline-implementer-agent.md` (loaded as a droid) and `plugins/rpi/skills/rpi/references/subagents/outline-implementer-agent.md` (read by the skill). Keep both copies identical. The same holds for the other four subagents.
