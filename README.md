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

[factory-dexhorthy/dstack](https://github.com/factory-dexhorthy/dstack) is the public release: one `dstack` plugin with `rpi`, `dexmode`, `prose`, `dr-showme`, and `eval-showme`. Its marketplace, plugin manifest, and README live in `release/dstack/`. To publish main:

```bash
scripts/release-dstack.sh
```

Plugin installs drop symlinks, so two files are generated copies. `dexmode/SKILL.md` is `rpi`'s `SKILL.md` under another name, and `rpi/references/prose.md` is the body of `prose/SKILL.md`. After editing either source, run `scripts/sync-skills.sh` and commit what it writes. The release script refuses to publish stale copies.

## rpi fork

Copied verbatim from humanlayer/skills at commit `4d69d20` (rpi 1.1.0), then edited here. Each implementer file exists twice: `plugins/rpi/agents/outline-implementer-agent.md` (loaded as a droid) and `plugins/rpi/skills/rpi/references/subagents/outline-implementer-agent.md` (read by the skill). Keep both copies identical. The same holds for the other four subagents.
