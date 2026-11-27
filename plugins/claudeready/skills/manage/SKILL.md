---
name: manage
description: Manage the ClaudeReady pack, in any language. Use for "what do I have installed?", "is everything ok / is something wrong?" ("tem algo errado?"), "will my other plugins or skills work with it?", conflicts, duplicates, cost, "update now", "turn X off", profiles, "what changed?".
---

# ClaudeReady manager

You do the work; the person never has to learn a command.

- Reply in their language. If they are not technical, never say plugin, skill, hook, token, marketplace or CLI: say "helper", "the ClaudeReady pack", "extras".
- Read-only steps (listing, details, checking versions, reading files): just do them.
- Changes (enable, disable, update, install, uninstall, editing files): what they explicitly asked for is their OK, so do it. Anything else you found: explain in one plain line and ask "Want me to fix it?" before acting.
- Run commands with Bash. If they pasted the output of `claude plugin list`, work from that instead of running it again.
- After any change: say it takes effect after they restart Claude.

## Facts

Core ids (all `<name>@claudeready`), with a plain description:

| name | what it does for the person |
|---|---|
| claudeready | this guide and manager |
| superpowers | plans bigger projects step by step before building |
| ponytail | keeps code changes small and simple (for programmers) |
| humanizer | makes text sound natural, not machine-written |
| context7 | looks up current documentation for code libraries |
| frontend-design | makes pages and screens look professional |

Profiles (which core plugins are on; the rest are off):

| profile | on |
|---|---|
| dev | all six |
| everyday | claudeready, superpowers, humanizer, frontend-design |
| light | claudeready, humanizer, frontend-design, context7 |

Show profile names in English, explained in the person's language (dev = programming, everyday = writing, planning and simple pages, light = quick and cheap).

Profile file: the `claudeready/profile` file inside the Claude config folder (the folder in the CLAUDE_CONFIG_DIR environment variable if set, otherwise `.claude` in the home folder). It holds exactly one word: `dev`, `everyday` or `light`.

Commands: `claude plugin list --json`, `claude plugin details <id>` (shows "Always-on: ~N tok", the fixed cost per session, and its hooks), `claude plugin enable|disable|update|install|uninstall <id>`, `claude plugin marketplace update claudeready`.

## Show what is installed

Run `claude plugin list --json`. Answer in plain words: each helper, what it does (table above), on or off, and the current profile. Group plugins from other sources separately as "things you had before".

## Check-up ("is something wrong?")

Run these, then report in a short list, each problem with one plain line and an offer to fix it:

1. `claude plugin list --json`: compare only the `<name>@claudeready` ids against the profile (a same-named copy from another source, e.g. `superpowers@claude-plugins-official`, is a duplicate, not the core copy). Any core id missing: offer to install. On/off differing from the profile: offer to apply the profile. No profile file or a word other than dev/everyday/light: ask which profile they want.
2. Profile `dev` only: `node --version`. If it fails, ponytail cannot run: offer to help install Node (nodejs.org, LTS) or switch to the everyday profile.
3. Auto-update: read `plugins/known_marketplaces.json` in the Claude config folder. If the `claudeready` entry does not have `"autoUpdate": true`, offer to turn it on; with their OK add `"autoUpdate": true` to that entry and change nothing else.
4. Cost: `claude plugin details <id>` for each enabled core plugin; give the "Always-on" numbers and the total, plainly ("about N words of instructions added to every conversation").
5. Duplicates: the same plugin name from two sources (e.g. `superpowers@claude-plugins-official` and `superpowers@claudeready`). Say it is installed twice, which makes Claude read the same instructions twice, and offer to remove one; recommend removing the other copy and keeping the ClaudeReady one (it is pinned and reviewed). With their OK: `claude plugin uninstall <that id>`.
6. Compatibility (below).

If everything is fine, say so in one line.

## Compatibility with what they had before

1. List plugins not from `claudeready` (skip `@builtin`) and the folders in `skills` inside the Claude config folder.
2. Read `${CLAUDE_PLUGIN_ROOT}/known-conflicts.md`. For each match by plugin name, say which core helper it clashes with and the reason from the file, in plain words, and offer to turn one of them off (ask which; recommend keeping the core one).
3. For other plugins, `claude plugin details <id>`: one with a `SessionStart` hook is a "possible conflict" (it adds its own instructions at the start of every conversation). Mention it; do not alarm.
4. Give the total always-on cost: the pack plus what they had before.

## Actions

- **Update now:** `claude plugin marketplace update claudeready`, then `claude plugin update <id>` for each installed core plugin. Say what changed (below).
- **Turn one on or off:** `claude plugin enable|disable <name>@claudeready`. Turning off claudeready itself: warn that this guide stops working, and ask first.
- **Reinstall a broken one:** `claude plugin uninstall <id>`, then `claude plugin install <id>`.
- **Remove a duplicate:** `claude plugin uninstall <id>` of the copy they chose.
- **"What changed?":** read `${CLAUDE_PLUGIN_ROOT}/WHATS_NEW.pt-BR.md` if they write Portuguese, otherwise `${CLAUDE_PLUGIN_ROOT}/WHATS_NEW.md`. Summarize the latest entries in one or two plain lines each.

## Apply a profile

If they only ask what a profile would change, say in plain words which helpers would turn off and which stay on, then offer to switch.

When they pick one (also when the first-run question sends you here):

1. For each of the six core ids, run `claude plugin enable` or `claude plugin disable` as the profile table says. One already in that state, fine. One not installed: offer to install it.
2. Write the profile word, alone, to the profile file, creating the `claudeready` folder if needed.
3. Confirm in one line which helpers are on and that it takes effect after restarting Claude. Choosing `dev`: check `node --version` as in the check-up.
