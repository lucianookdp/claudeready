# ClaudeReady v1 — Profile Packs Addendum

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Replace enable/disable profiles (proven broken in Task 6: a required dependency cannot be disabled, and forcing it makes the dependent plugin fail to load) with one installable pack per profile.

**Architecture:** `plugins/claudeready-core` holds everything that was in `plugins/claudeready` (guide, manage, credits, rules, hook, known-conflicts, WHATS_NEW, evals, eval-stubs) and has NO dependencies. Three content-free plugins `plugins/claudeready-dev`, `plugins/claudeready-everyday`, `plugins/claudeready-light` each declare `claudeready-core` plus their profile's upstream plugins as `dependencies`. Switching profile = install new pack, uninstall old pack, `claude plugin prune`.

**Spec:** `docs/superpowers/specs/2026-11-27-claudeready-design.md` (§7.4 revised). Base plan: `docs/superpowers/plans/2026-11-27-claudeready-v1.md` (its Global Constraints still apply except where this file overrides them).

## Global Constraints (overrides)

- Own plugins (exact names): `claudeready-core`, `claudeready-dev`, `claudeready-everyday`, `claudeready-light`. The plugin named `claudeready` no longer exists.
- Pack dependencies (exact):
  - `claudeready-dev`: claudeready-core, superpowers, ponytail, humanizer, context7, frontend-design
  - `claudeready-everyday`: claudeready-core, superpowers, humanizer, frontend-design
  - `claudeready-light`: claudeready-core, humanizer, frontend-design, context7
- Current profile = which `claudeready-<profile>@claudeready` is installed. The profile file (`claudeready/profile`) and `first-run.md` are removed; the hook prints `rules.md` only.
- Install commands (local form now): `claude plugin marketplace add <path>` then `claude plugin install claudeready-<profile>@claudeready`. After publication: `claude plugin install claudeready-<profile> --marketplace <owner>/claudeready`.
- Profile switch (manage skill, with the user's OK): `claude plugin install claudeready-<new>@claudeready`, `claude plugin uninstall claudeready-<old>@claudeready`, `claude plugin prune`; tell the user to restart Claude.
- Guide frontmatter + rules.md ≤ 300 tokens. No Python; hook uses only cat/test/builtins. No attribution lines in commits. Never add a remote or push. Evals: `--trust-plugin` allowed only for our own plugin folder (now `plugins/claudeready-core`), always `--ablation none --no-publish`; never grant state-changing tools.

## Review Focus

1. Switching from `light` to `dev` and back leaves no orphan upstream plugin and never removes `claudeready-core` mid-switch (install new before uninstalling old). Measured in Task 9.
2. A user who has two packs installed at once (e.g. dev + light) is told plainly and offered to keep one. Manage skill text, Task 8.
3. Deleting the profile file mechanism leaves no stale reference in any skill, README, test, rule or eval. Grep in Task 7/8.

---

### Task 7: Restructure into core + three packs

**Files:** `git mv plugins/claudeready plugins/claudeready-core`; create `plugins/claudeready-{dev,everyday,light}/.claude-plugin/plugin.json` (+ a 3-line README.md each); modify `.claude-plugin/marketplace.json`, `plugins/claudeready-core/.claude-plugin/plugin.json` (name `claudeready-core`, no `dependencies`), `plugins/claudeready-core/hooks/session-start.sh` (rules only), delete `plugins/claudeready-core/first-run.md`; update every path reference in `scripts/*.mjs`, `.github/workflows/upstream.yml`, `tests/*.test.mjs`, `.gitignore`, eval case/stub paths.

**Interfaces:** Produces the four plugin ids above; `scripts/lib/marketplace.mjs` unchanged API; tests: `tests/manifest.test.mjs` asserts the exact pack dependency sets and that core has no dependencies; `tests/hook.test.mjs` asserts the hook prints rules and never first-run text (first-run tests removed).

- [ ] Tests first: update manifest/hook/budget tests to the new layout → run → FAIL.
- [ ] Restructure; `node --test` → all PASS; `node scripts/credits.mjs --check` → 0; `claude plugin validate .` and each of the four plugin folders → no errors.
- [ ] `grep -rn "claudeready/profile\|first-run\|plugins/claudeready[^-]" --exclude-dir=.git --exclude-dir=.superpowers .` → only historical docs (specs/plans/notes) match.
- [ ] Commit `refactor: one installable pack per profile`.

### Task 8: Manager, guide and READMEs for packs (+ two pending wording fixes)

**Files:** `plugins/claudeready-core/skills/manage/SKILL.md`, `plugins/claudeready-core/skills/claudeready/SKILL.md`, `plugins/claudeready-core/rules.md`, `README.md`, `README.pt-BR.md`, `plugins/claudeready-core/README.md`, eval cases `manage-profile-light` (rename to `manage-profile-switch`) and any case mentioning the profile file.

- [ ] manage: detect current profile from installed `claudeready-*@claudeready`; check-up compares installed core plugins against the current pack's set; two packs installed → say so, offer to keep one; profile switch per Global Constraints (install new → uninstall old → prune → restart note), always asking first; "what would change?" answers without acting.
- [ ] Wording fix A (eval guide-email 0/3): rules.md tells Claude to invoke the humanizer skill on any draft meant for people before replying (stay ≤ 300 tokens).
- [ ] Wording fix B (probe told the user to type a command): manage says "if you cannot run commands here, say so plainly and offer to try again; never ask the user to type a command".
- [ ] READMEs: one install command per profile, with plain-language "who it's for"; switching explained; profile table unchanged in content.
- [ ] `node --test`, `credits.mjs --check`, `claude plugin validate` on all four plugins → green. Commit `feat: pack-based profiles in manager, guide and docs`.

### Task 9: Isolated install test and eval re-run

- [ ] In a temp `CLAUDE_CONFIG_DIR` (never the real one): add the local marketplace; install `claudeready-light` → list shows core + humanizer + frontend-design + context7 only; switch to `claudeready-dev` (install dev, uninstall light, prune) → all six, nothing orphaned; switch to `claudeready-everyday` → prune removes ponytail and context7; record every command and output in `docs/notes/install-test.md` (append "Profile packs" section). Delete the temp dir.
- [ ] Eval re-run against `plugins/claudeready-core` (real config, read-only grants only): all guide-* and manage-* cases, `--runs 3 --ablation none --no-publish --trust-plugin --max-cost-usd 4 --allow-tools Skill Read`. Record scores in `docs/notes/eval-limits.md` (append a dated results section).
- [ ] Commit `test: profile packs install and eval re-run`.
