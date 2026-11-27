// Upstream commit subjects reach Claude sessions through WHATS_NEW: keep only plain printable text.
export const plain = (s) =>
  String(s)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[^\p{L}\p{N} .,:;!?'"()/#%&+=@_-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

// shortcut: no-API-key fallback only (first commit subject, same for both languages); the workflow's polish step rewrites it.
export const whatsNewLine = (name, commits, lang) => `${name}: ${plain(commits[0] ?? "") || "updated"}`;
