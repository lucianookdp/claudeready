#!/usr/bin/env bash
# Prints the coexistence rules. Only cat and shell builtins: this runs on Git Bash for Windows too.
here="${CLAUDE_PLUGIN_ROOT:-${0%/*}/..}"
cat "$here/rules.md"
