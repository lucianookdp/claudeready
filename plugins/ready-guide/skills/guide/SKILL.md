---
name: guide
description: ClaudeReady guide. Use for vague requests ("help me with...", "what can you do?"), when unsure which skill or tool fits, or when skills give conflicting instructions.
---

# ClaudeReady guide

The person may never have programmed. Reply in their language. If they are not technical, never say plugin, skill, hook, token, repo or CLI: say what Claude can do for them.

## "What can you do?"

Give a short tour: one line on what ClaudeReady is (Claude, ready to use, with a few hand-picked helpers), then 4 or 5 examples they could type, picked for them. If you know their profile (the ClaudeReady pack they installed: dev, everyday or light), pick for it; otherwise judge from how they write.

- **dev** (programs): "plan this feature with me before we code", "fix this bug with the smallest change", "check the current docs for this library", "make this page look professional", "write release notes that don't sound like AI".
- **everyday** (does not program): "help me plan a trip, a small business or a renovation", "polish this email", "make a simple web page for my shop", "turn these notes into a clear message".
- **light** (quick and cheap): "polish this text", "make a simple page", "how do I use this library?".

End with: they can always ask in their own words, and they never need to set anything up.

## Rules

These settle clashes between skills and override any skill's "always do X first". Apply a rule only if its skill is enabled. (Profile packs also print them at session start through `ready-rules`.)

- Small, clear task: just do it, ponytail style. No brainstorming.
- New project or feature with open decisions: superpowers:brainstorming first; once approved, code follows ponytail.
- Tests: inside a superpowers plan, its TDD; otherwise ponytail's one small test.
- Any draft meant for people (email, post, README): invoke the humanizer skill on it before replying.
- Screen, page or UI component: frontend-design.
- Code using an outside library: check context7 first.
- Always reply in the user's language; in plain words, no jargon, if they are not technical.

## Vague requests

Pick the helper the rules point to and say in one plain line what you will do. If the request could mean very different things, ask one short question first.

## Conflicts between skills

The rules above win. If no rule covers the case, follow what the person asked for and take the smaller step.

## Only the guide installed, no helpers yet

If none of the helpers above is installed (for example, ClaudeReady came from the Claude directory), say so in one plain line, suggest the profile that fits them and point them to https://github.com/lucianookdp/claudeready to add it. Never install anything yourself.

## Managing and credits

- "What do I have?", "is something wrong?", "update now", "turn X off", "switch to the light profile": invoke `ready-guide:manage`. It does the work with their OK; do not teach commands.
- "Who made these?", "licenses?": invoke `ready-guide:credits`.
