# ClaudeReady

**Claude Code, ready in one command.** The best community skills, hand-picked, security-reviewed and set up to work together.

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-D97757.svg)](https://code.claude.com/docs/en/plugins)
[![Português](https://img.shields.io/badge/lang-pt--BR-009c3b.svg)](README.pt-BR.md)

[Leia em português (pt-BR)](README.pt-BR.md)

```
claude plugin install ready-dev --marketplace lucianookdp/claudeready
```

## Why ClaudeReady

Finding good skills means digging through catalogs, installing them one by one, discovering that two of them fight each other, and hoping no update ships something nasty. ClaudeReady does that work for you:

- **One command, whole setup.** Pick a profile (`dev`, `everyday` or `light`) and everything it needs comes with it.
- **Reviewed updates.** Every upstream plugin is pinned to a reviewed commit. A weekly check applies safe changes and sends anything that adds hooks, scripts, MCP servers, permissions or new skills to a human first.
- **They work together.** A small guide settles clashes (for example, superpowers' "brainstorm first" vs. ponytail's "smallest change") and picks the right helper for what you ask.
- **Plain language, your language.** Ask "is something wrong?" or "switch me to the light profile" and Claude does it for you, with your OK. Works for people who never programmed.
- **Credit where it's due.** No code is copied. Each plugin installs straight from its author, with its license and a link.

It does not copy anyone's code. Each upstream plugin is installed straight from its author's repository, pinned to a reviewed commit, with its own license intact. ClaudeReady only picks, pins and credits them.

## What you get

- **superpowers**, **ponytail**, **humanizer**, **context7**, **frontend-design**: the core, installed from their authors (credits below).
- **ready-guide** (this repo): a guide that picks the right helper and settles conflicts, a manager and check-up ("is something wrong?", duplicates, cost, auto-update, compatibility with what you already had, switching profiles), and a credits skill.
- **ready-rules** (this repo): a tiny session-start hook that prints the coexistence rules, so they apply in every conversation.
- **ready-dev**, **ready-everyday**, **ready-light** (this repo): one small pack per profile. A pack has no content of its own; it just brings in `ready-guide`, `ready-rules` and that profile's helpers.

## Install

Pick the one profile that fits how you use Claude and run its command once in a terminal (the Claude desktop app has no `/plugin` command):

- **You write code** (`dev`):

  ```
  claude plugin install ready-dev --marketplace lucianookdp/claudeready
  ```

- **You don't write code**, and want help planning, writing and making simple web pages (`everyday`):

  ```
  claude plugin install ready-everyday --marketplace lucianookdp/claudeready
  ```

- **You want Claude quick and cheap**, with fewer extras (`light`):

  ```
  claude plugin install ready-light --marketplace lucianookdp/claudeready
  ```

No `claude` command yet? Install Claude Code first (`npm install -g @anthropic-ai/claude-code`), run `claude` and sign in with `/login`.

From a local copy of this repository instead: `claude plugin marketplace add <path-to-claudeready>`, then `claude plugin install ready-<profile>@claudeready`.

Start Claude again. One thing is still off: auto-update is off by default for community catalogs like this one, so new reviewed versions do not reach you until it is on. Ask Claude "is something wrong?": the check-up sees it and offers to turn it on for you.

## Profiles

| Profile | On | For |
| --- | --- | --- |
| `dev` | ready-guide, superpowers, ponytail, humanizer, context7, frontend-design | people who program |
| `everyday` | ready-guide, superpowers, humanizer, frontend-design | planning, writing, simple web pages |
| `light` | ready-guide, humanizer, frontend-design, context7 | quick and cheap, fewer extras |

Your profile is simply the pack you installed. To switch, ask Claude, for example "switch to the light profile". It tells you which helpers will be added or removed and, with your OK, installs the new pack, removes the old one and clears out the helpers the new profile does not use. Restart Claude afterward. Node.js is only needed for `dev`.

## Updates

Every upstream plugin is pinned to an exact commit, so you only get a new version when ClaudeReady moves the pin. A check on GitHub compares each pin with the author's latest commit. An update is applied automatically only when every changed file is a Markdown or text document (or an image) outside `hooks/` and `bin/` (in any letter case) that was added, edited or deleted (not renamed or copied), and the change adds or removes no `hooks`, `allowed-tools`, `tools`, `disallowedTools`, `permissionMode`, `mcpServers` or `model` setting, adds no `` !`command` `` line, no network or process call (`curl`, `wget`, `fetch(`, `spawn(`, `exec(`, `child_process`) and no link inside skill, agent, command or output-style instructions, and its diff shows no ```` ```! ```` or ```` ~~~! ```` command block. Every added or edited document is also read whole at the new commit: it must contain no `` !` ``, ```` ```! ```` or ```` ~~~! ```` anywhere and no lone carriage return, and its frontmatter (the settings block at the top) must stay byte-for-byte the same. In a skill, agent, command or output-style file without a recognizable frontmatter, the first 40 lines must stay the same. A new skill, agent, command or output style always goes to a human review, and so does a skill that legitimately runs commands this way. The plugin's whole file list is checked too: any symlink or submodule inside the plugin folder, at it or above it, means a human review, and so does a file whose path matches the plugin folder only in letter case. Anything else (scripts, hooks, manifests and config files such as `plugin.json` or `.mcp.json`, license changes, a rewritten upstream history) waits for a human review.

What this guarantees: nothing that runs by itself or comes pre-approved (hooks, MCP or LSP servers, `!` command blocks, `allowed-tools`, `tools` or `permissionMode` settings, symlinks, new skills, agents or commands) gets in without a person reviewing it. What it does not guarantee: an edit to the text of an existing skill or document can still ask Claude to run a command. Only your own permission settings stand between that request and your computer.

Ask "what changed?" to read the plain-language notes (`WHATS_NEW`).

## Compatibility

The check-up lists what you installed before ClaudeReady, flags known clashes (see `plugins/ready-guide/known-conflicts.md`) and other plugins that add instructions at session start, shows the total fixed cost, and offers to turn off whatever conflicts. Nothing is changed without your OK.

## Credits

Every upstream author keeps their license and credit. Links go to the pinned commit.

<!-- credits:start -->
| Plugin | Author | License | Link | Pinned |
| --- | --- | --- | --- | --- |
| superpowers | Jesse Vincent | MIT | [source](https://github.com/obra/superpowers/tree/22f0b463e7a5e579904dd6211a520321035526f7) | `22f0b46` |
| ponytail | Dietrich Gebert | MIT | [source](https://github.com/DietrichGebert/ponytail/tree/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10) | `ebd8654` |
| humanizer | blader | MIT | [source](https://github.com/blader/humanizer/tree/a32f24407364c74c812b43c15926d638bee1e072) | `a32f244` |
| context7 | Upstash | Apache-2.0 | [source](https://github.com/anthropics/claude-plugins-official/tree/0fbfda5a91f4adc311daca25acc99132f40f0b6e/external_plugins/context7) | `0fbfda5` |
| frontend-design | Anthropic | Apache-2.0 | [source](https://github.com/anthropics/claude-plugins-official/tree/0fbfda5a91f4adc311daca25acc99132f40f0b6e/plugins/frontend-design) | `0fbfda5` |
<!-- credits:end -->

ClaudeReady's own code is MIT licensed (see `LICENSE`).

ClaudeReady is an independent community project. It is not affiliated with or endorsed by Anthropic.
