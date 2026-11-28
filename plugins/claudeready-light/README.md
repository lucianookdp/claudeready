# claudeready-light

The ClaudeReady profile for a quick, low-cost setup with fewer extras. It keeps Claude fast: text that doesn't sound machine-made (humanizer), good-looking web pages (frontend-design) and current library docs (context7). Nothing runs at session start except ClaudeReady's short rules.

It installs ClaudeReady's guide and manager plus: humanizer, frontend-design, context7. Each one comes straight from its author, pinned to a reviewed version, with its own license. Ask Claude "is something wrong?" for a check-up, or "switch to another profile" to change.

Install:

```
/plugin install claudeready-light --marketplace lucianookdp/claudeready
```

From a terminal: `claude plugin install claudeready-light --marketplace lucianookdp/claudeready`. Details and credits: https://github.com/lucianookdp/claudeready

## Try it

- "What can you do for me?" (a short tour, in your language)
- "Is something wrong with my Claude?" (check-up: missing or duplicate helpers, conflicts, cost, auto-update)
- "Switch me to the light profile" (explains what changes, then does it with your OK)

## Troubleshooting

Restart Claude after installing or switching profiles. If a helper seems missing, ask "is something wrong?" and the check-up offers to fix it. context7 needs a one-time authorization: type `/mcp` and authorize it. Questions and bugs: https://github.com/lucianookdp/claudeready/issues

## What it runs

A session-start hook prints ClaudeReady's short coexistence rules (a plain text file, no network). The manager runs read-only `claude plugin` commands for the check-up and asks before any change. Nothing is sent anywhere.
