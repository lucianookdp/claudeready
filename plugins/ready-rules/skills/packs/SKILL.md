---
name: packs
description: Install, switch, repair or update ClaudeReady profile packs (dev, everyday, light). Used by ready-guide:manage when the person asks to switch profile, reinstall a missing helper or update now.
---

# ClaudeReady packs (installed with a profile)

Always ask first, in the person's language, saying in one line what will be added and removed. Before any `prune -y`, run `claude plugin prune --dry-run` and name everything it lists in your OK question. Changes apply after restarting Claude.

## Switch profile
With their OK, in this order (the new pack goes in first, so the guide never disappears):
1. `claude plugin install ready-<new>@claudeready`
2. `claude plugin uninstall ready-<old>@claudeready`
3. `claude plugin prune -y`
4. Confirm which helpers they now have. Switching to `dev`: check `node --version`.

## Repair a missing helper
`claude plugin install ready-<profile>@claudeready` brings back any missing helper of their pack.

## Update now
`claude plugin marketplace update claudeready`, then `claude plugin update <id>` for each installed `@claudeready` plugin. Then say what changed (`ready-guide:manage`, "What changed?").
