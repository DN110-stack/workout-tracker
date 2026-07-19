#!/usr/bin/env bash
# Single entry point for all quality gates.
# Claude, CI, and pre-commit all call THIS — one definition of "clean", no drift.
set -uo pipefail

FAILED=0
run() {
  local label="$1"; shift
  echo ""
  echo "── $label"
  if "$@"; then
    echo "   PASS"
  else
    echo "   FAIL"
    FAILED=1
  fi
}

# Detect stack. Add your own branches as needed.
if [ -f package.json ]; then
  run "format"     npx prettier --check .
  run "lint"       npx eslint .
  run "typecheck"  npx tsc --noEmit
  run "test"       npm test --silent
elif [ -f pyproject.toml ]; then
  run "format"     ruff format --check .
  run "lint"       ruff check .
  run "typecheck"  mypy .
  run "test"       pytest -q
else
  echo ""
  echo "No package.json or pyproject.toml yet — nothing to check on a fresh clone."
  echo "This is expected before you've added project code. Once you do, this script"
  echo "auto-detects the stack. If you're intentionally using something else"
  echo "(Go, Rust, etc.), add a branch here — see README 'Per-stack setup'."
  exit 0
fi

# Secret scan — invariant, runs regardless of stack.
run "secret scan" bash scripts/secret-scan.sh

echo ""
if [ "$FAILED" -eq 0 ]; then
  echo "ALL GATES PASSED"
else
  echo "GATES FAILED — not done. Fix before merging."
fi
exit "$FAILED"
