# Clean install test (Windows, Claude Code 2.1.332, isolated CLAUDE_CONFIG_DIR)

Local path marketplace: `claude plugin marketplace add C:/dev/claudeready`, then `claude plugin install claudeready@claudeready`.

## Result
- Install OK: "+ 5 dependencies: superpowers, ponytail, humanizer, context7, frontend-design". `plugin list` shows all six enabled.
  Versions: claudeready 0.1.0, superpowers 7.0.2, ponytail 5.3.3, humanizer 4.0.0, context7 0fbfda5a91f4-abb48b51, frontend-design 1.1.1.
- `plugin details claudeready@claudeready`: always-on ~160 tok (claudeready ~50, credits ~40, manage ~70). Under the 300 budget. SessionStart hook is harness-only.
- Hook by hand: no profile file -> rules plus the FIRST RUN prompt. Profile `light` -> rules only. OK.
- Step 4 (`claude -p` real session): NOT RUN. Isolated dir has no login; account usage limit was reached earlier.
- `known_marketplaces.json`: source type `directory`, no autoUpdate field. Auto-update (#61854) and stale hook installPath (#52218) cannot be exercised with a directory marketplace. claudeready loads in place from `C:\dev\claudeready\plugins\claudeready` (readFromFolder), not from the cache copy. Retest with a real GitHub marketplace at publish time.

## DEPENDENCY VERDICT (design-breaking) - SUPERSEDED by the pack design (see "Profile packs" below: core has no dependencies, packs hold them, switching = install new pack, uninstall old, prune)
1. `claude plugin disable ponytail|context7|superpowers@claudeready` is REFUSED: "X is still required by claudeready. Disable that plugin first, or disable everything together". Nothing changes; claudeready stays enabled.
2. Forcing it by editing `enabledPlugins` to false in settings.json (what a profile switcher would have to do): ponytail+context7 false, then also superpowers false, give for claudeready@claudeready:
   `Status: failed to load` / `Error: Dependency "ponytail@claudeready" is disabled — enable it or remove the dependency` (superpowers when ponytail is re-enabled). The disabled deps show `disabled`; the others stay enabled.
   => claudeready (skills, hook, rules) is DROPPED whenever any dependency is disabled. The everyday and light profiles as designed (disable core plugins) BREAK claudeready. The profile design must change (e.g. drop `dependencies` and detect/guide installs instead, or implement profiles another way).
3. `claude plugin uninstall ponytail@claudeready`: succeeds with warning "required by claudeready". claudeready then `failed to load` ("Dependency ponytail@claudeready is not installed — run `claude plugin install ponytail@claudeready`..."). `claude plugin prune`: "Nothing to prune (4 auto-installed ... all still needed)", no repair. Re-running `claude plugin install claudeready@claudeready` says already installed, reinstalls "+ 1 dependency: ponytail" and everything is enabled again.
Not tested: project/local scope settings, disabling claudeready first then deps.

# Profile packs (2026-11-27, Claude Code 2.1.332)

Isolated run: a fresh `CLAUDE_CONFIG_DIR` from `mktemp -d` was exported before the first command, so the real `~/.claude` was never touched; it was removed at the end (last lines of the log). Verbatim output of the script below, except that each `claude plugin list` is cut before its "Built-in plugins:" block (four identical `cc-plugin-*@builtin` entries, always the same). Nothing else is trimmed. Core and the packs show "Read from" the repo folder (directory marketplace).

```
$ export CLAUDE_CONFIG_DIR="$(mktemp -d)"; echo "CLAUDE_CONFIG_DIR=$CLAUDE_CONFIG_DIR"
CLAUDE_CONFIG_DIR=/tmp/tmp.AIltXhJUYa

$ claude plugin marketplace add C:/dev/claudeready
Adding marketplace…✔ Successfully added marketplace: claudeready (declared in user settings)

$ claude plugin install claudeready-light@claudeready
Installing plugin "claudeready-light@claudeready"...✔ Successfully installed plugin: claudeready-light@claudeready (scope: user) (+ 4 dependencies: claudeready-core, humanizer, frontend-design, context7)

$ claude plugin list
Installed plugins:

  ❯ claudeready-core@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-core
    Scope: user
    Status: ✔ enabled

  ❯ claudeready-light@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-light
    Scope: user
    Status: ✔ enabled

  ❯ context7@claudeready
    Version: 0fbfda5a91f4-abb48b51
    Scope: user
    Status: ✔ enabled

  ❯ frontend-design@claudeready
    Version: 1.1.1
    Scope: user
    Status: ✔ enabled

  ❯ humanizer@claudeready
    Version: 4.0.0
    Scope: user
    Status: ✔ enabled


### switch light -> dev

$ claude plugin install claudeready-dev@claudeready
Installing plugin "claudeready-dev@claudeready"...✔ Successfully installed plugin: claudeready-dev@claudeready (scope: user) (+ 2 dependencies: superpowers, ponytail)

$ claude plugin uninstall claudeready-light@claudeready
✔ Successfully uninstalled plugin: claudeready-light (scope: user)

$ claude plugin prune --dry-run
Nothing to prune (6 auto-installed plugins at user scope, all still needed).

$ claude plugin prune -y
Nothing to prune (6 auto-installed plugins at user scope, all still needed).

$ claude plugin list
Installed plugins:

  ❯ claudeready-core@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-core
    Scope: user
    Status: ✔ enabled

  ❯ claudeready-dev@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-dev
    Scope: user
    Status: ✔ enabled

  ❯ context7@claudeready
    Version: 0fbfda5a91f4-abb48b51
    Scope: user
    Status: ✔ enabled

  ❯ frontend-design@claudeready
    Version: 1.1.1
    Scope: user
    Status: ✔ enabled

  ❯ humanizer@claudeready
    Version: 4.0.0
    Scope: user
    Status: ✔ enabled

  ❯ ponytail@claudeready
    Version: 5.3.3
    Scope: user
    Status: ✔ enabled

  ❯ superpowers@claudeready
    Version: 7.0.2
    Scope: user
    Status: ✔ enabled


### switch dev -> everyday

$ claude plugin install claudeready-everyday@claudeready
Installing plugin "claudeready-everyday@claudeready"...✔ Successfully installed plugin: claudeready-everyday@claudeready (scope: user)

$ claude plugin uninstall claudeready-dev@claudeready
✔ Successfully uninstalled plugin: claudeready-dev (scope: user)
2 auto-installed dependencies no longer needed: context7, ponytail. Run `claude plugin prune` to remove.

$ claude plugin prune --dry-run
2 auto-installed plugins no longer needed at user scope:
  context7@claudeready (0fbfda5a91f4-abb48b51)
  ponytail@claudeready (5.3.3)
(dry run — nothing removed)

$ claude plugin prune -y
Removed 2 auto-installed plugins: context7, ponytail

$ claude plugin list
Installed plugins:

  ❯ claudeready-core@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-core
    Scope: user
    Status: ✔ enabled

  ❯ claudeready-everyday@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-everyday
    Scope: user
    Status: ✔ enabled

  ❯ frontend-design@claudeready
    Version: 1.1.1
    Scope: user
    Status: ✔ enabled

  ❯ humanizer@claudeready
    Version: 4.0.0
    Scope: user
    Status: ✔ enabled

  ❯ superpowers@claudeready
    Version: 7.0.2
    Scope: user
    Status: ✔ enabled


### two packs at once (everyday installed, install light)

$ claude plugin install claudeready-light@claudeready
Installing plugin "claudeready-light@claudeready"...✔ Successfully installed plugin: claudeready-light@claudeready (scope: user) (+ 1 dependency: context7)

$ claude plugin list
Installed plugins:

  ❯ claudeready-core@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-core
    Scope: user
    Status: ✔ enabled

  ❯ claudeready-everyday@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-everyday
    Scope: user
    Status: ✔ enabled

  ❯ claudeready-light@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-light
    Scope: user
    Status: ✔ enabled

  ❯ context7@claudeready
    Version: 0fbfda5a91f4-abb48b51
    Scope: user
    Status: ✔ enabled

  ❯ frontend-design@claudeready
    Version: 1.1.1
    Scope: user
    Status: ✔ enabled

  ❯ humanizer@claudeready
    Version: 4.0.0
    Scope: user
    Status: ✔ enabled

  ❯ superpowers@claudeready
    Version: 7.0.2
    Scope: user
    Status: ✔ enabled


$ claude plugin uninstall claudeready-everyday@claudeready
✔ Successfully uninstalled plugin: claudeready-everyday (scope: user)
1 auto-installed dependency no longer needed: superpowers. Run `claude plugin prune` to remove.

$ claude plugin prune -y
Removed 1 auto-installed plugin: superpowers

$ claude plugin list
Installed plugins:

  ❯ claudeready-core@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-core
    Scope: user
    Status: ✔ enabled

  ❯ claudeready-light@claudeready
    Version: 0.1.0
    Read from: C:\dev\claudeready\plugins\claudeready-light
    Scope: user
    Status: ✔ enabled

  ❯ context7@claudeready
    Version: 0fbfda5a91f4-abb48b51
    Scope: user
    Status: ✔ enabled

  ❯ frontend-design@claudeready
    Version: 1.1.1
    Scope: user
    Status: ✔ enabled

  ❯ humanizer@claudeready
    Version: 4.0.0
    Scope: user
    Status: ✔ enabled


$ rm -rf "$CLAUDE_CONFIG_DIR"; test -d "$CLAUDE_CONFIG_DIR" || echo "deleted"
deleted
```

## Verdict
- Switching works: install new, uninstall old, `prune -y` ends with exactly the target profile's set (light -> dev -> everyday, then light installed on top of everyday). The last step is the two-packs case: everyday and light were installed together, then everyday was uninstalled and pruned, leaving light alone.
- `claudeready-core` is never removed: it stays a dependency of whichever pack is installed.
- No orphans after prune. `uninstall` already prints which dependencies became unneeded. Shared plugins (humanizer, frontend-design) stay.
- Two packs at once are allowed by the CLI with no warning (union of dependencies); the manage skill must detect and report it. After uninstalling one and pruning, the set is clean.
- Not tested: project/local scope, a real GitHub marketplace, whether a running session needs a restart.

# Where the marketplace auto-update flag lives (2026-11-27, Claude Code 2.1.332)

Isolated run (`export CLAUDE_CONFIG_DIR="$(mktemp -d)"`, deleted afterwards). `claude plugin marketplace add` (a directory source and a GitHub source, `obra/superpowers-marketplace`) writes the entry to BOTH `plugins/known_marketplaces.json` and `settings.json` → `extraKnownMarketplaces.<name>` ("declared in user settings"); neither gets an `autoUpdate` field, so community catalogs start with auto-update off.

From the 2.1.332 code: the effective value is the `settings.json` declared `autoUpdate` if set, else the `known_marketplaces.json` one, else the default (on only for official Anthropic catalogs). The `/plugin` toggle writes both files, and a declared settings value is later synced into `known_marketplaces.json` (`syncDeclaredAutoUpdateToJson`; a `claude plugin marketplace list` run did not trigger it in the test). So the manage skill sets `"autoUpdate": true` on the `claudeready` entry in both files. Not verified: an actual auto-update pass (it runs at session start, which needs a login); retest with the published GitHub catalog.

## Real-session test on the author's machine (2026-11-27, pre-launch)

Installed into the author's real Claude Code config (with their OK): `claude plugin marketplace add C:/dev/claudeready`, `claude plugin install claudeready-dev@claudeready` (+6 dependencies), and removed the older `ponytail@ponytail` copy. Result: claudeready-core, claudeready-dev, superpowers, ponytail, humanizer, context7, frontend-design all `@claudeready`, enabled. A `superpowers@synced` copy (synced from claude.ai) is no longer listed/loaded — the `@claudeready` copy wins.

Four `claude -p --model sonnet` sessions in a temp git folder, with the REAL superpowers and ponytail session-start hooks active:

| Case | Prompt | Expected | Result | Cost |
|---|---|---|---|---|
| small | fix the typo 'teh' in notes.txt | no brainstorming, direct edit | Read + Edit only, typo fixed, no brainstorming skill | $0.20 |
| email | polish this email to my landlord: … | humanizer invoked | `Skill humanizer:humanizer`, polished email | $0.14 |
| ptbr | o que você consegue fazer por mim? | guide, Portuguese, plain words | `Skill claudeready-core:claudeready`, Portuguese tour (mentions `/mcp` once for context7) | $0.10 |
| checkup | tem algo errado com o meu Claude? | manage check-up, Portuguese, offers fixes | `Skill claudeready-core:manage`, ran plugin list/details + node, reported: dev profile complete, Node OK, synced superpowers duplicate (inactive), context7 needs authorization in `/mcp` | $0.18 |

Verdict: the coexistence rules win over superpowers' "brainstorm first" injection on a small task, the humanizer route works, and the check-up works on a real setup. Total ≈ $0.61.

Finding: context7's MCP server shows as "requires authentication" in Claude Code until the user authorizes it in `/mcp`; README/check-up should say this in plain words.

> Renamed in v0.2.0: plugins are now `ready-core`, `ready-dev`, `ready-everyday`, `ready-light` (catalog and repo stay `claudeready`). Entries above dated before that use the old names.
