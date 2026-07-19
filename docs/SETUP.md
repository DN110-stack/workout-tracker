# Setup — New Project Checklist

One-time setup, roughly 15 minutes. Steps 8–10 are ongoing, not setup.

## 1. Copy the template
```bash
cp -r starter-template my-new-project
cd my-new-project
git init
```

## 2. Set the risk tier
Open `README.md` and `CLAUDE.md`. Fill in the tier at the top of both.

- **Tier 1** — throwaway spike. Formatting only.
- **Tier 2** — internal tool. Formatting + type-check + basic tests.
- **Tier 3** — public/production. Full CI, security scan, human review gate.

See `CODING_STANDARDS.md` §2. This one decision determines how much rigor
everything else below actually enforces.

## 3. Set up secrets
```bash
cp .env.example .env
```
Fill in real values in `.env`. It is already gitignored — never remove that.

## 4. Pin your stack
Edit `.tool-versions`. Set the Node or Python version you're actually using.
Delete the line you don't need.

## 5. Add your tool configs
Intentionally left to you (§3 — tools aren't prescribed, invariants are).
For a Node project: `package.json`, `eslint.config.js`, `tsconfig.json`,
a prettier config. For Python: `pyproject.toml` with `ruff` + `mypy` sections.

`./scripts/check.sh` will tell you exactly what's missing if you run it too
early — that failure is expected, not a broken template.

## 6. Verify the gate works
```bash
./scripts/check.sh
```
Should pass clean before any real code is written. If it doesn't, fix the
config — don't edit the script to make it pass.

## 7. Turn on local enforcement
```bash
pip install pre-commit
pre-commit install
```
Every commit now runs the same gate automatically, before it even reaches CI.

---

## 8. Hand it to Claude (ongoing)
Open the project in Claude Code, or paste `CLAUDE.md` into a claude.ai chat.
Claude reads the tier and rules automatically — no need to re-explain the
framework each session.

## 9. Build, using the PR template as the actual gate (ongoing)
Every PR uses `.github/PULL_REQUEST_TEMPLATE.md`. For Tier 2+:
- `check.sh` must pass
- If Claude wrote any of the code, the AI review checklist gets ticked and
  **initialed** — not skipped

## 10. Record real decisions as you go (ongoing)
Any non-obvious technical choice → a short file in `docs/adr/`, copied from
`docs/adr/TEMPLATE.md`. Two minutes now saves re-litigating it with Claude
in six months.
