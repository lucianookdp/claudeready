# claudeready-core (plugin)

The ClaudeReady guide, manager/check-up, rules and credits, shared by every profile. You do not install it by hand: each profile pack (`claudeready-dev`, `claudeready-everyday`, `claudeready-light`) brings it in. See the repository `README.md` for install steps, profiles and credits.

Install a profile, with dev, everyday or light in place of `<profile>`:

```
claude plugin install claudeready-<profile> --marketplace lucianookdp/claudeready
```

To install only the guide and manager, without any helpers:

```
/plugin install claudeready-core --marketplace lucianookdp/claudeready
```

## Try it

- "What can you do for me?" (a short tour, in your language)
- "Is something wrong with my Claude?" (check-up: missing or duplicate helpers, conflicts, cost, auto-update)
- "Switch me to the light profile" (explains what changes, then does it with your OK)

## Troubleshooting

Restart Claude after installing or switching profiles. If a helper seems missing, ask "is something wrong?" and the check-up offers to fix it. context7 needs a one-time authorization: type `/mcp` and authorize it. Questions and bugs: https://github.com/lucianookdp/claudeready/issues

## What it runs

A session-start hook prints ClaudeReady's short coexistence rules (a plain text file, no network). The manager runs read-only `claude plugin` commands for the check-up and asks before any change. Nothing is sent anywhere.
