# Clean install test (Windows, Claude Code 2.1.332, isolated CLAUDE_CONFIG_DIR)

Local path marketplace: `claude plugin marketplace add C:/dev/claudeready`, then `claude plugin install claudeready@claudeready`.

## Result
- Install OK: "+ 5 dependencies: superpowers, ponytail, humanizer, context7, frontend-design". `plugin list` shows all six enabled.
  Versions: claudeready 0.1.0, superpowers 7.0.2, ponytail 5.3.3, humanizer 4.0.0, context7 0fbfda5a91f4-abb48b51, frontend-design 1.1.1.
- `plugin details claudeready@claudeready`: always-on ~160 tok (claudeready ~50, credits ~40, manage ~70). Under the 300 budget. SessionStart hook is harness-only.
- Hook by hand: no profile file -> rules plus the FIRST RUN prompt. Profile `light` -> rules only. OK.
- Step 4 (`claude -p` real session): NOT RUN. Isolated dir has no login; account usage limit was reached earlier.
- `known_marketplaces.json`: source type `directory`, no autoUpdate field. Auto-update (#61854) and stale hook installPath (#52218) cannot be exercised with a directory marketplace. claudeready loads in place from `C:\dev\claudeready\plugins\claudeready` (readFromFolder), not from the cache copy. Retest with a real GitHub marketplace at publish time.

## DEPENDENCY VERDICT (design-breaking)
1. `claude plugin disable ponytail|context7|superpowers@claudeready` is REFUSED: "X is still required by claudeready. Disable that plugin first, or disable everything together". Nothing changes; claudeready stays enabled.
2. Forcing it by editing `enabledPlugins` to false in settings.json (what a profile switcher would have to do): ponytail+context7 false, then also superpowers false, give for claudeready@claudeready:
   `Status: failed to load` / `Error: Dependency "ponytail@claudeready" is disabled — enable it or remove the dependency` (superpowers when ponytail is re-enabled). The disabled deps show `disabled`; the others stay enabled.
   => claudeready (skills, hook, rules) is DROPPED whenever any dependency is disabled. The everyday and light profiles as designed (disable core plugins) BREAK claudeready. The profile design must change (e.g. drop `dependencies` and detect/guide installs instead, or implement profiles another way).
3. `claude plugin uninstall ponytail@claudeready`: succeeds with warning "required by claudeready". claudeready then `failed to load` ("Dependency ponytail@claudeready is not installed — run `claude plugin install ponytail@claudeready`..."). `claude plugin prune`: "Nothing to prune (4 auto-installed ... all still needed)", no repair. Re-running `claude plugin install claudeready@claudeready` says already installed, reinstalls "+ 1 dependency: ponytail" and everything is enabled again.
Not tested: project/local scope settings, disabling claudeready first then deps.

# Profile packs (2026-11-27, Claude Code 2.1.332, isolated CLAUDE_CONFIG_DIR in a mktemp dir, deleted afterwards)

Local marketplace; every state-changing command ran with `CLAUDE_CONFIG_DIR` pointing at the temp dir. The real `~/.claude` was not touched. Built-in `cc-plugin-*@builtin` entries appear in every `list` and are ignored below.

| # | Command | Output (trimmed) | Resulting plugins |
|---|---|---|---|
| 1 | `plugin marketplace add C:/dev/claudeready` | Successfully added marketplace: claudeready | none |
| 2 | `plugin install claudeready-light@claudeready` | `+ 4 dependencies: claudeready-core, humanizer, frontend-design, context7` | core, light, humanizer, frontend-design, context7 (exactly as expected) |
| 3 | `plugin install claudeready-dev@claudeready` | `+ 2 dependencies: superpowers, ponytail` | light + dev packs, core, all five upstream |
| 4 | `plugin uninstall claudeready-light@claudeready` | Successfully uninstalled; no "no longer needed" notice | core, dev, all five upstream |
| 5 | `plugin prune --dry-run` | Nothing to prune (6 auto-installed plugins at user scope, all still needed). | unchanged |
| 6 | `plugin prune -y` | same "Nothing to prune" | core + 5 upstream + dev (expected set) |
| 7 | `plugin install claudeready-everyday@claudeready` | Successfully installed (no new deps) | dev + everyday both present |
| 8 | `plugin uninstall claudeready-dev@claudeready` | `2 auto-installed dependencies no longer needed: context7, ponytail. Run plugin prune to remove.` | |
| 9 | `plugin prune --dry-run` | `context7@claudeready (0fbfda5a91f4-abb48b51)`, `ponytail@claudeready (5.3.3)` (dry run, nothing removed) | unchanged |
| 10 | `plugin prune -y` | `Removed 2 auto-installed plugins: context7, ponytail` | core, everyday, superpowers, humanizer, frontend-design |
| 11 | `plugin install claudeready-light@claudeready` (everyday still installed) | `+ 1 dependency: context7` | everyday + light both installed; core, superpowers, humanizer, frontend-design, context7 |
| 12 | `plugin uninstall claudeready-everyday@claudeready` | `1 auto-installed dependency no longer needed: superpowers.` | |
| 13 | `plugin prune -y` | `Removed 1 auto-installed plugin: superpowers` | core, light, humanizer, frontend-design, context7 |

Versions: core/packs 0.1.0, superpowers 7.0.2, ponytail 5.3.3, humanizer 4.0.0, context7 0fbfda5a91f4-abb48b51, frontend-design 1.1.1. Packs and core "Read from" the repo folder (directory marketplace).

## Verdict
- Switching works: install new, uninstall old, `prune -y` ends with exactly the target profile's set (light -> dev -> everyday -> light checked).
- `claudeready-core` is never removed: it stays a dependency of whichever pack is installed. Uninstalling a pack never touched it.
- No orphans after prune. Before prune, `uninstall` already prints which dependencies became unneeded (so the manage skill can quote it). Prune only removes auto-installed plugins that no installed pack needs: a shared plugin (humanizer, frontend-design) stays.
- Two packs at once is allowed by the CLI with no warning; the union of dependencies is installed (step 7, 11). The manage skill must detect and report it. After uninstalling one and pruning, the set is clean (step 13).
- Not tested: project/local scope, a real GitHub marketplace, whether a running session needs a restart to pick up changes.
