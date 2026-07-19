# Starter Template

Scaffold that makes `CODING_STANDARDS.md` **self-enforcing** rather than aspirational.
Standards that require effort get skipped. Standards baked into a template don't.

**New project? Start with [`docs/SETUP.md`](docs/SETUP.md)** — the full step-by-step walkthrough.

**Risk tier:** [SET: 1 / 2 / 3 — see CODING_STANDARDS.md §2]

## Setup

```bash
# 1. Copy this template, then:
cp .env.example .env          # fill it in; .env is gitignored
chmod +x scripts/*.sh

# 2. Set your risk tier in README.md + CLAUDE.md

# 3. Install your stack's tooling, then verify the gate runs:
./scripts/check.sh

# 4. Optional but recommended:
pip install pre-commit && pre-commit install
```

## How the framework maps to real files

| Standard | Enforced by |
|---|---|
| §2 Risk tiers | Declared here + in `CLAUDE.md`; PR template asks per-PR |
| §3 Invariants | `scripts/check.sh` (one definition of "clean") |
| §5 Automated enforcement | `.pre-commit-config.yaml` locally, `.github/workflows/ci.yml` on PRs |
| §6 AI review gate | `.github/PULL_REQUEST_TEMPLATE.md` — checklist + initials, no initials no merge |
| §7 Secrets | `scripts/secret-scan.sh`, `.gitignore`, `.env.example` |
| §8 Env parity | `.env.example` is the shared contract across environments |
| §10 Exceptions | `scripts/check-exceptions.sh` — **undated or expired exceptions fail CI** |
| §11 Governance | `docs/adr/` records why decisions were made |

The key idea: **one script (`check.sh`) is the single definition of "done"** — Claude, pre-commit, and CI all call it. No drift between what runs locally and what runs in CI.

## Per-stack setup

`scripts/check.sh` auto-detects Node (`package.json`) or Python (`pyproject.toml`).
Add a branch for other stacks. The *invariants* stay the same — only tools change (§3).

**Note:** this template deliberately does not ship an `eslint.config.js`, `tsconfig.json`,
or `ruff`/`mypy` config — tool choice and config is a per-project decision (§3), not
something to inherit blindly. On first run, `check.sh` will fail until you add these.
That failure is expected, not a bug in the template.

## Known limitations — read this

- **`secret-scan.sh` is a cheap first net, not real security tooling.** It catches common obvious mistakes. For Tier 3, add gitleaks or trufflehog. A pass here does not mean "audited".
- **`check.sh` assumes tooling is installed.** It fails loudly if not — intentional; silent skips are worse.
- **The AI review gate cannot be automated.** That's the point — it exists precisely for what CI can't catch (hallucinated packages, plausible-but-wrong logic, needless dependencies). It relies on a human genuinely doing it.
- **This template covers code quality only.** Shipping publicly also needs legal, infra, incident response, and data handling — out of scope here by design.
