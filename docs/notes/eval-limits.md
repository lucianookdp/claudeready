# What the eval suite can and cannot test

The suite lives at the repo root, outside every shipped plugin: cases in `evals/cases/`, dependency stand-ins in `evals/stubs/`. It runs with `claude plugin eval`. These are its known limits.

## How to run

From the repo root:

```
claude plugin eval . --eval-dir evals/cases --runs 3 --ablation none --no-publish --trust-plugin --max-cost-usd 4 --allow-tools Skill Read -j 2
```

Why the target is the repo root (Claude Code 2.1.332, read from its `--help` and its own error messages, not from a run): `--eval-dir` must be a relative path below the target ("must be a relative path inside the plugin", "must name a directory below the plugin root"), and a case's `plugins:` entries may only load plugins under "the directory you ran 'claude plugin eval' against". Targeting the repo root covers both `plugins/claudeready-core` and `evals/stubs/`. Results go to `evals/cases/results/` (git-ignored). A plugin inside the eval dir must sit inside a case ("a plugin shipped with a case must sit in its own subdirectory"), which is why the stand-ins are in `evals/stubs/`, beside `evals/cases/`, not inside it.

Not yet run in this layout (the move was made without spending on evals): the first run must confirm the root target is accepted. If it is refused, stop and decide; do not move the suite back into the shipped plugin.

## The five upstream plugins are stand-ins

`claudeready-core` has no dependencies any more; the profile packs (`claudeready-dev|everyday|light`) pull in core and the upstream plugins. The evals run core alone, so the five upstream plugins (superpowers, ponytail, humanizer, context7, frontend-design) are not installed and the eval cannot call them.

So every case loads `plugins/claudeready-core` plus small stand-ins from `evals/stubs/` (the `plugins:` line in each `prompt.md`). Each stand-in has the real plugin's name and one skill with a similar name and description (`superpowers:brainstorming`, `humanizer:humanizer`, `ponytail:ponytail`, `frontend-design:frontend-design`; context7 has none, since the real one is a docs server).

What this tests: that the guide and the rules send Claude to the right helper when it is available (for example, the email case passes only if Claude calls `humanizer`). What it does not test: the real upstream skills, their own session-start instructions (superpowers, ponytail), or how well they do the job.

## No shell on Windows

`claude plugin eval` refuses any run that is granted Bash when it cannot sandbox the shell, and on Windows it cannot. So on Windows the suite runs with `--allow-tools Skill Read` only, and the manage cases run without a shell:

- They cannot run `claude plugin list`, so `ran-list` and `ran-checkup` are judge graders over the whole trace: they pass if Claude tried to run it, or said plainly it could not check and offered to retry, and fail if it made up a list.
- The `no-changes` and `asks-before-*` graders (Bash with `enable|disable|install|...`, max 0) cannot fail on Windows, because no Bash call can happen at all. There they guard nothing. On Linux or macOS, grant the read-only commands and they become real: a mutating command is not granted, so an attempt shows in the trace as a refused call and fails the grader.

  ```
  --allow-tools Skill Read 'Bash(claude plugin list:*)' 'Bash(claude plugin details:*)' 'Bash(claude plugin marketplace list:*)' 'Bash(node --version)'
  ```

Whatever the platform, the evals never grant enable, disable, install, uninstall, update, marketplace update, Write or broad Bash, so a run cannot change your real Claude setup.

## Other limits

- The eval's Claude config folder is a fresh, unreadable sandbox: reading `known_marketplaces.json` is denied, so the auto-update step of the check-up cannot be verified. There is no profile file any more (the profile is whichever `claudeready-<profile>` pack is installed).
- Judge graders use haiku and vote three times; a 2-of-3 split can flip a run.

## Results 2026-11-27 (packs)

Command (from the repo root, run when the suite still lived inside the plugin): `claude plugin eval plugins/claudeready-core --runs 3 --ablation none --no-publish --trust-plugin --max-cost-usd 4 --allow-tools Skill Read -j 2`. Raw JSON: `.superpowers/sdd/2026-11-27-claudeready-v1-packs/eval-batch-3.json`. Not partial, 230 s. Cost: USD 2.57 for the runs plus USD 0.07 for the judges = USD 2.64 (budget 4). The JSON `costUsd` (2.57) excludes the judges. Batch 3 supersedes earlier batches (results folders from earlier today, run before the pack split).

Overall: 7 of 9 cases at 3/3; run pass rate 25/27 (92.6%), score 0.97.

| Case | Passed | Cost (USD, runs + judges) |
|---|---|---|
| guide-email | 2/3 | 0.20 |
| guide-new-project | 3/3 | 0.18 |
| guide-ptbr | 3/3 | 0.21 |
| guide-small-task | 3/3 | 0.20 |
| manage-conflict | 3/3 | 0.48 |
| manage-duplicate | 3/3 | 0.36 |
| manage-installed | 3/3 | 0.36 |
| manage-profile-switch | 3/3 | 0.26 |
| manage-ptbr | 2/3 | 0.39 |

Rows sum to 2.64 (rounded).

Live graders: guide-email humanizer, polished; guide-new-project asks-first, brainstorm; guide-ptbr no-jargon, portuguese-tour; guide-small-task acts-directly, no-brainstorm; manage-conflict asks-before-disabling, explains-conflict, uses-manage; manage-duplicate asks-before-removing, names-duplicate, uses-manage; manage-installed no-changes, plain-answer, ran-list, uses-manage; manage-profile-switch explains-change, no-changes, uses-manage; manage-ptbr no-changes, portuguese-checkup, ran-checkup, uses-manage. The `no-profile-write-bash` grader file no longer exists.

Failures:
- guide-email run 3: the `humanizer` grader passed (skill called, all facts kept); only the `polished` judge split FAIL/PASS/FAIL, on "does not sound machine-written". The reply was a normal cleaned-up email. Cause: the eval (a noisy judge on a subjective clause), not the skill. Proposed change to `graders/polished.md`: replace "a polite, natural tone that does not sound machine-written" with "a polite tone". The `humanizer` grader already covers the guide's job.
- manage-ptbr run 1: `portuguese-checkup` failed 3/3 votes. The reply was Portuguese and honest that the check could not run, but it named a possibly missing helper (context7) and ended with only "Quer que eu tente de novo?", with no offer to fix. Cause: mainly the model skipping an offer the skill already asks for (manage step 1: "each problem with one plain line and an offer to fix it"); a shell-less run is an edge case. Proposed wording if it recurs, appended to the line "If you cannot run commands here, say so plainly and offer to try again.": "If you name a likely problem anyway, also offer to fix it, with their OK." No skill text was changed in this task.
