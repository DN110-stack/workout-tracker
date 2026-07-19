# Project Rules (auto-loaded)

**Risk tier:** [SET THIS: 1 / 2 / 3 — see CODING_STANDARDS.md §2]

Read `CODING_STANDARDS.md` before writing code. Terse rules below.

## Invariants (never violate)
- No secrets, keys, tokens, or credentials in source. `.env` only, `.env` is gitignored.
- No new dependency without justifying it. Prefer stdlib / existing deps. If <20 lines of code solves it, write the 20 lines.
- Every package you introduce must actually exist and be maintained — do not invent packages or APIs. If unsure, say so instead of guessing.
- Follow each language's idiomatic naming (Python: snake_case, TS/JS: camelCase, Go: MixedCaps). Do not force one convention across languages.
- Type-check must pass. Lint must pass. Tests must pass. A failing check means not done.

## Before you finish any task
Run: `./scripts/check.sh` — do not report work as complete until it exits clean.

## When you're unsure
State the uncertainty explicitly. Do not fill gaps with plausible-looking invention.
For fast-moving areas (auth, cloud SDKs, framework APIs), verify against current docs rather than relying on memory.

## Flag for human review
Anything touching money, auth, user data, or external network calls — flag it in your summary. Do not treat it as routine.
