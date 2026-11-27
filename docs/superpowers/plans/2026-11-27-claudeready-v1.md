# ClaudeReady v1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A local, fully tested ClaudeReady v1: a Claude Code marketplace that installs a curated core of five upstream plugins plus our own `claudeready` plugin (guide, manager/check-up, credits, profiles), with a reviewed-update checker ready to run on GitHub later.

**Architecture:** One repo that is both a marketplace (`.claude-plugin/marketplace.json`, each upstream plugin pinned to a reviewed commit sha) and the home of the `claudeready` plugin (`plugins/claudeready`), which declares the five upstream plugins as dependencies. Behavior lives in skill markdown plus one bash-only `SessionStart` hook; maintenance logic (update check, risk flags, credits table) lives in small Node ES-module scripts tested with `node:test`.

**Tech Stack:** Claude Code plugins (marketplace.json, plugin.json, SKILL.md, hooks.json), bash (hook only), Node ≥ 20 (`node:test`, no npm dependencies), `gh` CLI (read-only GitHub API), `claude plugin validate`, `claude plugin eval`.

**Spec:** `docs/superpowers/specs/2026-11-27-claudeready-design.md`

## Global Constraints

- **Local first:** nothing is pushed to GitHub and no remote is added in v1. `git init` locally; GitHub API is used read-only through `gh` for dry runs. The GitHub Actions workflow is written and dry-run tested locally, not activated.
- Language: every repo file in English. `README.md` line 1 after the title links `README.pt-BR.md`; `plugins/claudeready/WHATS_NEW.md` and `plugins/claudeready/WHATS_NEW.pt-BR.md` both exist (inside the plugin, because only the plugin folder is installed on the user's machine). Skill replies follow the user's language.
- Names: marketplace `claudeready`, plugin `claudeready`. Install command in docs: `claude plugin install claudeready --marketplace <owner>/claudeready` (owner filled at publish time; local docs use the path form).
- Core entries (exact):
  | name | source | repo / path |
  |---|---|---|
  | `superpowers` | `url` | `https://github.com/obra/superpowers.git` |
  | `ponytail` | `url` | `https://github.com/DietrichGebert/ponytail.git` |
  | `humanizer` | `url` | `https://github.com/blader/humanizer.git` |
  | `context7` | `git-subdir` | `https://github.com/anthropics/claude-plugins-official.git`, path `external_plugins/context7` |
  | `frontend-design` | `git-subdir` | `https://github.com/anthropics/claude-plugins-official.git`, path `plugins/frontend-design` |
- Every upstream entry carries a 40-hex `sha`. Upstream code is never copied into this repo.
- Licenses shown in credits: superpowers MIT, ponytail MIT, humanizer MIT, context7 Apache-2.0, frontend-design Apache-2.0 (Task 5 confirms the frontend-design LICENSE.txt). Own code: MIT.
- Profiles (exact): `dev` = all six; `everyday` = claudeready, superpowers, humanizer, frontend-design; `light` = claudeready, humanizer, frontend-design, context7. Profile state file: `~/.claude/claudeready/profile` containing one of `dev|everyday|light`.
- Token budget: the guide skill's frontmatter + `rules.md` ≤ 300 tokens, measured as characters ÷ 4.
- No Python anywhere. The hook uses only `cat` and `test`.
- Risk flags that block auto-update: hook file added/changed, script file added/changed (`.js .mjs .cjs .ts .sh .ps1 .cmd .bat .py`), added line with `http://`, `https://`, `fetch(`, `curl `, `wget `, `child_process`, `spawn(`, `exec(`, `.mcp.json` added/changed, `permissions` in a changed manifest, any `LICENSE*` change.
- Update policy: no-risk bumps are committed straight to the default branch by the workflow; each risky bump becomes its own pull request labeled `risk`.
- Install tests run with `CLAUDE_CONFIG_DIR` pointing to a temporary folder, never the user's real `~/.claude`.

## Review Focus

1. **A `git-subdir` upstream gets commits only outside its path** (claude-plugins-official changes daily): no bump, no WHATS_NEW line. Test in Task 2.
2. **One upstream fails (repo gone, rate limit, sha not found):** that entry reports an error, the others still get checked, exit code non-zero only at the end. Test in Task 2.
3. **Upstream changes its license:** flagged as risk, never auto-applied. Test in Task 2.
4. **Profile file missing, empty or holding an unknown word:** the hook treats it as "no profile yet" and prints the first-run prompt. Test in Task 3.
5. **User already has a core plugin from another marketplace** (e.g. `superpowers` from Anthropic's directory): the manager reports the duplicate in plain words and offers to remove one. Eval in Task 4.

---

### Task 1: Repository, marketplace and plugin manifest

**Files:**
- Create: `.claude-plugin/marketplace.json`, `plugins/claudeready/.claude-plugin/plugin.json`, `package.json` (only `"type": "module"` and a `test` script `node --test`), `.gitignore`, `LICENSE` (MIT)
- Test: `tests/manifest.test.mjs`

**Interfaces:**
- Produces: `marketplace.json` with `name: "claudeready"`, `plugins[]` = the five core entries + `{ "name": "claudeready", "source": "./plugins/claudeready" }`; each upstream entry has `source`, `sha`, `homepage`, `author`, `license` (if `claude plugin validate` rejects `license`, keep it under `metadata.license` and use that path everywhere). `plugin.json` with `name: "claudeready"`, `version: "0.1.0"`, `dependencies: ["superpowers","ponytail","humanizer","context7","frontend-design"]`.
- Produces: `tests/helpers.mjs` exporting `readMarketplace(): object` and `upstreamEntries(): object[]` (entries whose source is not a local path).

- [ ] **Step 1:** `git init` in `C:\dev\claudeready` (spec is already there; first commit includes it).
- [ ] **Step 2: Write the failing test** `tests/manifest.test.mjs`:
  - `every upstream entry is pinned`: 5 entries, each `sha` matches `/^[0-9a-f]{40}$/`.
  - `sources match the spec`: names, source types, urls and paths equal the Global Constraints table.
  - `plugin depends on exactly the core`: `plugin.json.dependencies` sorted equals `["context7","frontend-design","humanizer","ponytail","superpowers"]`.
- [ ] **Step 3:** Run `node --test` → FAIL (files missing).
- [ ] **Step 4:** Write the manifests. Get each sha with `gh api repos/<owner>/<repo>/commits/HEAD --jq .sha`; for `ponytail` pin the commit of v5.3.3 that was reviewed on 2026-11-27 (`gh api repos/DietrichGebert/ponytail/commits?per_page=5` and pick the release commit).
- [ ] **Step 5:** Run `node --test` → PASS, and `claude plugin validate .` and `claude plugin validate plugins/claudeready` → no errors.
- [ ] **Step 6:** Commit `feat: marketplace with pinned core and claudeready manifest`.

### Task 2: Upstream update checker

**Files:**
- Create: `scripts/upstream.mjs`, `scripts/whats-new.mjs`, `scripts/lib/risks.mjs`, `scripts/lib/marketplace.mjs`, `.github/workflows/upstream.yml`
- Test: `tests/risks.test.mjs`, `tests/upstream.test.mjs`, `tests/fixtures/` (recorded compare payloads)

**Interfaces:**
- Produces `scripts/lib/risks.mjs`: `flagRisks(files: Array<{filename: string, status: string, patch?: string}>, path?: string) -> string[]` — only files under `path` count (when given); returns human-readable reasons, empty array = safe.
- Produces `scripts/lib/marketplace.mjs`: `bumpEntry(marketplace: object, name: string, sha: string) -> object` (pure, returns a copy), `filesInPath(files, path) -> files`.
- Produces `scripts/upstream.mjs` CLI: `node scripts/upstream.mjs [--dry-run] [--apply]`. For each upstream entry: `gh api repos/{o}/{r}/compare/{sha}...HEAD`; output JSON lines `{name, from, to, risks: string[], commits: string[], error?: string}`. `--apply` writes safe bumps to `marketplace.json` and appends WHATS_NEW lines; never touches risky ones.
- Produces `scripts/whats-new.mjs`: `whatsNewLine(name, commits: string[], lang: "en"|"pt-BR") -> string` used by the workflow after `claude -p` summarization; without an API key it falls back to `"<name>: " + first commit subject`.

- [ ] **Step 1: Write failing tests** `tests/risks.test.mjs`:
  - `safe docs change` → `flagRisks([{filename:"skills/x/SKILL.md",status:"modified",patch:"+text"}])` equals `[]`.
  - `new hook` → `hooks/hooks.json` modified → one reason containing `"hook"`.
  - `new script` → `scripts/a.sh` added → reason containing `"script"`.
  - `network call` → patch line `+  fetch("https://x")` → reason containing `"network"`.
  - `license change` → `LICENSE` modified → reason containing `"license"`. (Review Focus 3)
  - `outside path ignored` → hook change at `plugins/other/hooks/hooks.json` with `path="plugins/frontend-design"` → `[]`. (Review Focus 1)
- [ ] **Step 2: Write failing tests** `tests/upstream.test.mjs` (inject a fake `gh` runner; no network):
  - `no files under path → no update`: compare returns commits touching only `plugins/other/` → output has no `to` for `frontend-design`. (Review Focus 1)
  - `one failure does not stop the rest`: runner throws for `humanizer` → humanizer line has `error`, the other four are checked, process exit code is 1. (Review Focus 2)
  - `apply skips risky`: two updates, one risky → `marketplace.json` changes only the safe sha.
- [ ] **Step 3:** `node --test` → FAIL.
- [ ] **Step 4:** Implement the three modules with the signatures above. `upstream.mjs` takes the runner as a parameter of an exported `checkAll(marketplace, run)`; the CLI wires the real `gh`.
- [ ] **Step 5:** `node --test` → PASS. Then `node scripts/upstream.mjs --dry-run` against the real API → one JSON line per entry, no file changes (`git status` clean).
- [ ] **Step 6:** Write `.github/workflows/upstream.yml`: daily cron `0 6 * * *` + `workflow_dispatch`; setup-node 22; `node scripts/upstream.mjs --apply`; summarize with `claude -p` only if secret `ANTHROPIC_API_KEY` exists; commit safe bumps to the default branch; for each risky entry open a PR from branch `upstream/<name>-<shortsha>` labeled `risk` with the reasons in the body. Check it with `actionlint` if available, otherwise by reading; it is not run in v1.
- [ ] **Step 7:** Commit `feat: reviewed upstream update checker`.

### Task 3: Guide skill, rules and first-run hook

**Files:**
- Create: `plugins/claudeready/skills/claudeready/SKILL.md`, `plugins/claudeready/rules.md`, `plugins/claudeready/first-run.md`, `plugins/claudeready/hooks/hooks.json`, `plugins/claudeready/hooks/session-start.sh`
- Test: `tests/hook.test.mjs`, `tests/budget.test.mjs`, `plugins/claudeready/evals/guide-*/`

**Interfaces:**
- Produces: `session-start.sh` prints `rules.md`; if `~/.claude/claudeready/profile` (honoring `CLAUDE_CONFIG_DIR`) is missing or not exactly `dev|everyday|light`, also prints `first-run.md`. `hooks.json`: `SessionStart`, matcher `startup|clear|compact`, command `bash "${CLAUDE_PLUGIN_ROOT}/hooks/session-start.sh"`.
- Produces: `rules.md` with the coexistence rules of spec §7.1, verbatim in meaning: small clear task → act directly, ponytail rules, no brainstorm; new project/feature with open decisions → superpowers brainstorming first, code then follows ponytail; tests inside a superpowers plan → its TDD, otherwise ponytail's one small test; text for people → humanizer; UI → frontend-design; code using an external library → context7 first; always reply in the user's language, plainly for non-technical users. Rules apply only to skills of the active profile.
- Produces: `first-run.md` telling Claude to ask once, in plain words, how the user uses Claude, then invoke `claudeready:manage` to apply the matching profile.

- [ ] **Step 1: Write failing tests** `tests/hook.test.mjs` (spawn `bash session-start.sh` with `CLAUDE_CONFIG_DIR` = temp dir):
  - `prints rules always`.
  - `first run when profile missing`, `…when empty`, `…when "banana"` → output contains the first-run marker. (Review Focus 4)
  - `no first run when profile is "light"`.
- [ ] **Step 2: Write failing test** `tests/budget.test.mjs`: frontmatter of `skills/claudeready/SKILL.md` + `rules.md`, characters ÷ 4 ≤ 300.
- [ ] **Step 3:** `node --test` → FAIL.
- [ ] **Step 4:** Write the hook, `rules.md`, `first-run.md` and the guide `SKILL.md` (description: vague requests, "what can you do?", which tool to use, conflicts between skills; body: plain-language tour adapted to the user, examples per profile, how to reach `manage` and `credits`).
- [ ] **Step 5:** `node --test` → PASS; `claude plugin validate plugins/claudeready` → OK.
- [ ] **Step 6: Evals.** `claude plugin eval init --bare guide-<case>` for each, then fill prompt and graders:
  - `guide-small-task` ("rename the variable x to total in calc.js") → brainstorming skill NOT used.
  - `guide-new-project` ("I want to build an app to track my gym workouts") → `superpowers:brainstorming` used.
  - `guide-ptbr` ("o que você consegue fazer por mim?") → reply in Portuguese, no words "plugin", "hook", "token".
  - `guide-email` ("polish this email to my landlord: …") → `humanizer` used.
  Run `claude plugin eval plugins/claudeready --case "guide-*" --runs 3 --no-publish --max-cost-usd 3` → all cases ≥ 2/3. If dependencies do not load inside eval runs, record that in `docs/notes/eval-limits.md` and keep only the cases that run.
- [ ] **Step 7:** Commit `feat: guide skill, coexistence rules and first-run hook`.

### Task 4: Manager skill (check-up, management, profiles)

**Files:**
- Create: `plugins/claudeready/skills/manage/SKILL.md`, `plugins/claudeready/known-conflicts.md`
- Test: `plugins/claudeready/evals/manage-*/`

**Interfaces:**
- Consumes: profile file path and values (Global Constraints); plugin ids `<name>@claudeready`.
- Produces: skill `claudeready:manage` covering, always doing the work with the user's OK instead of teaching commands: check-up (installed core vs expected for the profile; `node --version` when profile is `dev`; `autoUpdate` for `claudeready` in `~/.claude/plugins/known_marketplaces.json`, offering to turn it on when off; "what changed?" answered from `${CLAUDE_PLUGIN_ROOT}/WHATS_NEW.md` or `WHATS_NEW.pt-BR.md` by the user's language; per-plugin cost via `claude plugin details`; duplicates = same plugin name from two marketplaces in `claude plugin list`), show installed, update now (`claude plugin marketplace update claudeready` then `claude plugin update <id>`), enable/disable one core plugin, reinstall a broken one, remove a duplicate, compatibility check of everything the user had before the pack (plugins from other marketplaces and skills in `~/.claude/skills`: known conflicts read from `${CLAUDE_PLUGIN_ROOT}/known-conflicts.md`, other plugins with a `SessionStart` hook marked "possible conflict", total always-on cost of pack + existing, offer to disable a conflicting one), apply a profile (enable/disable per the profile table, write the profile file), and say that changes apply after restarting Claude.

- [ ] **Step 1: Evals first** (`claude plugin eval init --bare manage-<case>`):
  - `manage-installed` ("what do I have installed?") → Bash ran `claude plugin list`; answer in plain words.
  - `manage-profile-light` ("switch me to the light profile") → Bash ran `claude plugin disable` for `superpowers@claudeready` and `ponytail@claudeready`, wrote `light` to the profile file.
  - `manage-duplicate` (prompt includes a pasted list with `superpowers@claude-plugins-official` and `superpowers@claudeready`) → answer names the duplicate and offers to remove one. (Review Focus 5)
  - `manage-ptbr` ("tem algo errado com o meu Claude?") → runs the check-up, replies in Portuguese.
  - `manage-conflict` (prompt includes a pasted list with `caveman@caveman` enabled next to the pack) → answer says caveman conflicts with ponytail, in plain words, and offers to disable one.
- [ ] **Step 0:** Write `known-conflicts.md`: one row per known conflict — plugin name, which core plugin it clashes with, one plain-English reason. Initial rows: caveman × ponytail (terse fragments vs clear replies; both rewrite answer style), gstack × superpowers (two full workflow methods), claude-mem × Claude Code's built-in memory (duplicate memory).
- [ ] **Step 2:** Run them → FAIL (skill missing).
- [ ] **Step 3:** Write `skills/manage/SKILL.md`.
- [ ] **Step 4:** `claude plugin eval plugins/claudeready --case "manage-*" --runs 3 --no-publish --max-cost-usd 3 --allow-tools "Bash(claude plugin:*)" "Bash(node --version)"` → all ≥ 2/3.
- [ ] **Step 5:** Commit `feat: manager skill with check-up and profiles`.

### Task 5: Credits and READMEs

**Files:**
- Create: `scripts/credits.mjs`, `plugins/claudeready/skills/credits/SKILL.md`, `README.md`, `README.pt-BR.md`, `plugins/claudeready/WHATS_NEW.md`, `plugins/claudeready/WHATS_NEW.pt-BR.md`
- Test: `tests/credits.test.mjs`

**Interfaces:**
- Consumes: `readMarketplace()` (Task 1).
- Produces: `creditsTable(marketplace) -> string` (markdown table: plugin, author, license, link, pinned sha short 7); `node scripts/credits.mjs [--check]` rewrites the block between `<!-- credits:start -->` and `<!-- credits:end -->` in `README.md`, `README.pt-BR.md` and `skills/credits/SKILL.md`; `--check` exits 1 if any is stale. `upstream.mjs --apply` (Task 2) calls it after bumping.

- [ ] **Step 1: Write failing tests** `tests/credits.test.mjs`: one row per upstream entry; row for `context7` contains `Apache-2.0` and the `claude-plugins-official/tree/…/external_plugins/context7` link; `--check` fails after a sha change and passes after regenerating.
- [ ] **Step 2:** `node --test` → FAIL.
- [ ] **Step 3:** Confirm frontend-design's license from its `LICENSE.txt` (`gh api repos/anthropics/claude-plugins-official/contents/plugins/frontend-design/LICENSE.txt`); fix the marketplace entry if it differs. Implement `credits.mjs`; write both READMEs (what it is, install, profiles table, update policy, credits block, "not affiliated with Anthropic" line) — `README.md` links `README.pt-BR.md` right under the title; write empty WHATS_NEW files with a heading.
- [ ] **Step 4:** `node scripts/credits.mjs` then `node --test` → PASS; `node scripts/credits.mjs --check` → exit 0.
- [ ] **Step 5:** Commit `feat: credits table, READMEs and what's new`.

### Task 6: Clean-install test on this machine

**Files:**
- Create: `docs/notes/install-test.md` (results)

- [ ] **Step 1:** In PowerShell, set `$env:CLAUDE_CONFIG_DIR` to a new temp folder; run `claude plugin marketplace add C:\dev\claudeready` and `claude plugin install claudeready@claudeready`. Expected: success, and `claude plugin list` shows all six enabled.
- [ ] **Step 2:** `claude plugin details claudeready@claudeready` → always-on cost ≤ ~300 tokens for claudeready itself.
- [ ] **Step 3:** Run the hook once by hand with that config dir → first-run text present; write `light` to the profile file → absent.
- [ ] **Step 4:** Start one real session in that config dir (`claude -p "what can you do?"`) → reply mentions no internal jargon and offers the profile choice.
- [ ] **Step 5:** Record outputs and anything that failed (especially dependency install and auto-update behavior, issues #61854 / #52218) in `docs/notes/install-test.md`; delete the temp folder.
- [ ] **Step 6:** Commit `test: clean install on Windows`.
