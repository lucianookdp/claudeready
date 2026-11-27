# Known conflicts

Plugins from outside ClaudeReady that clash with a core plugin. The manage skill reads this list during the check-up; add one row per conflict.

| plugin | clashes with | why, in plain words |
|---|---|---|
| caveman | ponytail | Caveman makes replies short broken fragments, ponytail wants clear complete replies, and both rewrite how every answer is written. |
| gstack | superpowers | Both are a full step-by-step method for building software, so Claude gets two workflows that pull in different directions. |
| claude-mem | Claude Code's built-in memory | Claude Code already remembers things between sessions; a second memory system duplicates it and can bring back stale notes. |
