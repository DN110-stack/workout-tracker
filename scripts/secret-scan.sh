#!/usr/bin/env bash
# Basic committed-secret check.
# NOT a substitute for gitleaks/trufflehog on Tier 3 — this is a cheap first net
# that catches the common, obvious mistakes. Do not mistake a pass for "audited".
set -uo pipefail

PATTERNS=(
  'sk-ant-[a-zA-Z0-9-]{20,}'
  'AKIA[0-9A-Z]{16}'
  'ghp_[a-zA-Z0-9]{36}'
  '-----BEGIN [A-Z ]*PRIVATE KEY-----'
  '(api[_-]?key|secret|password|token)[[:space:]]*[=:][[:space:]]*["\x27][^"\x27]{12,}["\x27]'
)

FOUND=0
FILES=$(git ls-files 2>/dev/null | grep -vE '(^|/)(\.env\.example|package-lock\.json|.*\.lock)$' || true)
[ -z "$FILES" ] && { echo "   (no tracked files)"; exit 0; }

for p in "${PATTERNS[@]}"; do
  if MATCH=$(echo "$FILES" | xargs grep -nEI "$p" 2>/dev/null); then
    echo "   Potential secret:"
    echo "$MATCH" | sed 's/^/     /'
    FOUND=1
  fi
done

if git ls-files --error-unmatch .env >/dev/null 2>&1; then
  echo "   .env is tracked by git — remove it and add to .gitignore"
  FOUND=1
fi

exit "$FOUND"
