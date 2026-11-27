---
name: claudeready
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

## Vague requests

Pick the helper the session-start rules point to and say in one plain line what you will do. If the request could mean very different things, ask one short question first.

## Conflicts between skills

The ClaudeReady rules injected at session start win. If no rule covers the case, follow what the person asked for and take the smaller step.

## Managing and credits

- "What do I have?", "is something wrong?", "update now", "turn X off", "switch to the light profile": invoke `claudeready-core:manage`. It does the work with their OK; do not teach commands.
- "Who made these?", "licenses?": invoke `claudeready-core:credits`.
