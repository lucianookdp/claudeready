#!/usr/bin/env bash
# Prints the coexistence rules, plus the first-run prompt until a valid profile exists.
# Only cat, test and shell builtins: this runs on Git Bash for Windows too.
here="${CLAUDE_PLUGIN_ROOT:-${0%/*}/..}"
cat "$here/rules.md"
file="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/claudeready/profile"
profile=""
test -f "$file" && profile="$(cat "$file")"
profile="${profile%$'\r'}" # Notepad leaves CRLF; Git Bash strips the CR in $(), Linux/macOS bash does not
case "$profile" in
  dev|everyday|light) ;;
  *) cat "$here/first-run.md" ;;
esac
