// shortcut: no-API-key fallback only (first commit subject, same for both languages); the workflow's `claude -p` step polishes it.
export const whatsNewLine = (name, commits, lang) => `${name}: ${commits[0] ?? "updated"}`;
