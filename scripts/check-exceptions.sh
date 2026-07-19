#!/usr/bin/env bash
# Enforces CODING_STANDARDS.md §10: no exception is permanent by default.
# Undated exceptions are bugs. Expired exceptions block the build.
# Without this, "revisit by" is a comment nobody ever reads again.
set -uo pipefail

TODAY=$(date +%Y-%m-%d)
FAILED=0

# Match only real exception comments: the marker must be followed by ':'.
# Prose mentions (docs, CI job names, this script) are excluded by path so the
# checker never flags its own machinery.
MATCHES=$(git ls-files \
  | grep -vE '^(scripts/check-exceptions\.sh|CODING_STANDARDS\.md|CLAUDE\.md|README\.md|\.github/)' \
  | xargs grep -nIE 'STANDARDS-EXCEPTION:' 2>/dev/null || true)

[ -z "$MATCHES" ] && { echo "No exceptions found."; exit 0; }

while IFS= read -r line; do
  DATE=$(echo "$line" | grep -oE 'revisit by [0-9]{4}-[0-9]{2}-[0-9]{2}' | grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}' || true)
  if [ -z "$DATE" ]; then
    echo "UNDATED exception (needs 'revisit by YYYY-MM-DD'):"
    echo "  $line"
    FAILED=1
  elif [[ "$DATE" < "$TODAY" ]]; then
    echo "EXPIRED exception (due $DATE):"
    echo "  $line"
    FAILED=1
  else
    echo "OK (due $DATE): ${line%%:*}"
  fi
done <<< "$MATCHES"

exit "$FAILED"
