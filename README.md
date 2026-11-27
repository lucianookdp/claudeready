# ClaudeReady

[Leia em português (pt-BR)](README.pt-BR.md)

Claude Code, ready to use. ClaudeReady installs a small, hand-picked core of community plugins plus its own `claudeready` plugin, keeps them current, and talks to you in plain language (in your language).

It does not copy anyone's code. Each upstream plugin is installed straight from its author's repository, pinned to a reviewed commit, with its own license intact. ClaudeReady only picks, pins and credits them.

## What you get

- **superpowers**, **ponytail**, **humanizer**, **context7**, **frontend-design**: the core, installed from their authors (credits below).
- **claudeready** (this repo): a guide that picks the right helper and settles conflicts, a manager and check-up ("is something wrong?", duplicates, cost, auto-update, compatibility with what you already had), profiles, and a credits skill.

## Install

The Claude desktop app has no `/plugin` command, so install once from a terminal. Local form (use this now), with the path to this folder:

```
claude plugin marketplace add <path-to-claudeready>
claude plugin install claudeready@claudeready
```

After publication on GitHub (not available yet), the form will be:

```
claude plugin install claudeready --marketplace <owner>/claudeready
```

Start Claude again. On the first session it asks, once, how you use Claude and applies a profile. Installing `claudeready` brings the whole core; the profile only turns helpers on or off.

## Profiles

| Profile | On | For |
| --- | --- | --- |
| `dev` | claudeready, superpowers, ponytail, humanizer, context7, frontend-design | people who program |
| `everyday` | claudeready, superpowers, humanizer, frontend-design | planning, writing, simple web pages |
| `light` | claudeready, humanizer, frontend-design, context7 | quick and cheap, fewer extras |

Switch any time by asking, for example "switch to the light profile". The choice is stored in `~/.claude/claudeready/profile` (or under `CLAUDE_CONFIG_DIR`). Node.js is only needed for `dev`.

## Updates

Every upstream plugin is pinned to an exact commit, so you only get a new version when ClaudeReady moves the pin. A daily check compares each pin with the author's latest commit and flags risks: new or changed hooks, scripts, network calls, MCP servers, permissions or license changes. Safe updates are applied automatically; risky ones wait for a human review. Ask "what changed?" to read the plain-language notes (`WHATS_NEW`). Turn on auto-update for the marketplace; the check-up verifies it.

## Compatibility

The check-up lists what you installed before ClaudeReady, flags known clashes (see `plugins/claudeready-core/known-conflicts.md`) and other plugins that add instructions at session start, shows the total fixed cost, and offers to turn off whatever conflicts. Nothing is changed without your OK.

## Credits

Every upstream author keeps their license and credit. Links go to the pinned commit.

<!-- credits:start -->
| Plugin | Author | License | Link | Pinned |
| --- | --- | --- | --- | --- |
| superpowers | Jesse Vincent | MIT | [source](https://github.com/obra/superpowers) | `22f0b46` |
| ponytail | Dietrich Gebert | MIT | [source](https://github.com/DietrichGebert/ponytail) | `7801d06` |
| humanizer | blader | MIT | [source](https://github.com/blader/humanizer) | `a32f244` |
| context7 | Upstash | Apache-2.0 | [source](https://github.com/anthropics/claude-plugins-official/tree/0fbfda5a91f4adc311daca25acc99132f40f0b6e/external_plugins/context7) | `0fbfda5` |
| frontend-design | Anthropic | Apache-2.0 | [source](https://github.com/anthropics/claude-plugins-official/tree/0fbfda5a91f4adc311daca25acc99132f40f0b6e/plugins/frontend-design) | `0fbfda5` |
<!-- credits:end -->

ClaudeReady's own code is MIT licensed (see `LICENSE`).

ClaudeReady is an independent community project. It is not affiliated with or endorsed by Anthropic.
