# ready-rules

ClaudeReady's coexistence rules. A small session-start hook prints a plain text file (`rules.md`) so that the helpers in a ClaudeReady profile work together: a small task is just done without a brainstorming round, a new project is planned first, text meant for people goes through humanizer, and Claude always answers in your language.

You do not install it by hand: the profile packs (`ready-dev`, `ready-everyday`, `ready-light`) bring it in. It runs no network calls and changes nothing; it only prints the rules at the start of a session.

```
claude plugin install ready-dev --marketplace lucianookdp/claudeready
```

Details and credits: https://github.com/lucianookdp/claudeready
