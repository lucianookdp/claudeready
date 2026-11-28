# claudeready-dev

The ClaudeReady profile for people who write code. It plans before building (superpowers), keeps changes small and readable (ponytail), writes text that doesn't sound machine-made (humanizer), looks up current library docs (context7) and gives web pages a deliberate design (frontend-design).

It installs ClaudeReady's guide and manager plus: superpowers, ponytail, humanizer, context7, frontend-design. Each one comes straight from its author, pinned to a reviewed version, with its own license. Ask Claude "is something wrong?" for a check-up, or "switch to another profile" to change.

Install:

```
/plugin install claudeready-dev --marketplace lucianookdp/claudeready
```

From a terminal: `claude plugin install claudeready-dev --marketplace lucianookdp/claudeready`. Details and credits: https://github.com/lucianookdp/claudeready

## Try it

- "What can you do for me?" (a short tour, in your language)
- "Is something wrong with my Claude?" (check-up: missing or duplicate helpers, conflicts, cost, auto-update)
- "Switch me to the light profile" (explains what changes, then does it with your OK)

## Troubleshooting

Restart Claude after installing or switching profiles. If a helper seems missing, ask "is something wrong?" and the check-up offers to fix it. context7 needs a one-time authorization: type `/mcp` and authorize it. Questions and bugs: https://github.com/lucianookdp/claudeready/issues

## What it runs

A session-start hook prints ClaudeReady's short coexistence rules (a plain text file, no network). The manager runs read-only `claude plugin` commands for the check-up and asks before any change. Nothing is sent anywhere.
