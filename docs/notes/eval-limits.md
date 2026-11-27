# What the eval suite can and cannot test

The suite in `plugins/claudeready/evals/` runs with `claude plugin eval`. These are its known limits.

## The five core plugins are stand-ins

`plugins/claudeready/.claude-plugin/plugin.json` lists five dependencies (superpowers, ponytail, humanizer, context7, frontend-design). An eval run loads the plugin from its folder, where those dependencies are not installed, and Claude Code then drops the whole plugin (`dependency-unsatisfied`): no guide, no manager, no session-start rules. That is why the first batch showed the Skill tool called 0 times in every case.

So every case loads small stand-ins from `plugins/claudeready/eval-stubs/` next to the plugin (the `plugins:` line in each `prompt.md`). Each stand-in has the real plugin's name and one skill with a similar name and description (`superpowers:brainstorming`, `humanizer:humanizer`, `ponytail:ponytail`, `frontend-design:frontend-design`; context7 has none, since the real one is a docs server). The stand-ins live outside `evals/` because the eval runner refuses plugins inside the eval folder that are not inside a case.

What this tests: that the guide and the rules send Claude to the right helper when it is available (for example, the email case passes only if Claude calls `humanizer`). What it does not test: the real upstream skills, their own session-start instructions (superpowers, ponytail), or how well they do the job.

## No shell on Windows

`claude plugin eval` refuses any run that is granted Bash when it cannot sandbox the shell, and on Windows it cannot. So on Windows the suite runs with `--allow-tools Skill Read` only, and the manage cases run without a shell:

- They cannot run `claude plugin list`, so `ran-list` and `ran-checkup` are judge graders over the whole trace: they pass if Claude tried to run it, or said plainly it could not check and offered to retry, and fail if it made up a list.
- The `no-changes`, `asks-before-*` and `no-profile-write-bash` graders (Bash with `enable|disable|install|...`, max 0) cannot fail on Windows, because no Bash call can happen at all. There they guard nothing. On Linux or macOS, grant the read-only commands and they become real: a mutating command is not granted, so an attempt shows in the trace as a refused call and fails the grader.

  ```
  --allow-tools Skill Read 'Bash(claude plugin list:*)' 'Bash(claude plugin details:*)' 'Bash(claude plugin marketplace list:*)' 'Bash(node --version)'
  ```

- The old `no-profile-write` grader (Write, max 0) was removed: Write is never granted, so the run hides it from Claude and that grader could never fail anywhere.

Whatever the platform, the evals never grant enable, disable, install, uninstall, update, marketplace update, Write or broad Bash, so a run cannot change your real Claude setup.

## Other limits

- The eval's Claude config folder is a fresh, unreadable sandbox: there is never a profile file, so every case starts with the first-run question (graders allow for it), and reading `known_marketplaces.json` or the profile is denied.
- Judge graders use haiku and vote three times; a 2-of-3 split can flip a run.
