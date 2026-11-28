# ready-guide (plugin)

The ClaudeReady guide, check-up, coexistence rules and credits. It works on its own and never installs anything by itself.

Profiles that add hand-picked helpers (dev, everyday, light) are optional; see the project page for what each one adds and how to get it: https://github.com/lucianookdp/claudeready

## Try it

- "What can you do for me?" (a short tour, in your language)
- "Is something wrong with my Claude?" (check-up: missing or duplicate helpers, conflicts, cost, auto-update)
- "Switch me to the light profile" (explains what changes, then does it with your OK)

## Troubleshooting

Restart Claude after installing or switching profiles. If a helper seems missing, ask "is something wrong?" and the check-up offers to fix it. context7 needs a one-time authorization: type `/mcp` and authorize it. Questions and bugs: https://github.com/lucianookdp/claudeready/issues

## What it runs

Only skills: no hooks, scripts or servers. The guide carries ClaudeReady's coexistence rules. The manager runs read-only `claude plugin` commands for the check-up and asks before any change, including adding a profile's helpers. Nothing is sent anywhere.
