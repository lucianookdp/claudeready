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
