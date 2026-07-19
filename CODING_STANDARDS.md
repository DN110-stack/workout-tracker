# Coding Standards Framework (v2)

**Owner:** [assign a name]
**Last reviewed:** [date]
**Applies to:** All projects, AI-assisted or human-written

---

## 0. Changelog

| Date | Change | Reason |
|---|---|---|
| v1 | Initial draft | Baseline framework |
| v2 | Added risk tiers, invariants over tools, AI review gate, governance | Addressed rigidity and lack of enforcement |
| v2.1 | Added re-tiering trigger, concrete AI review checklist + sign-off, measurable testing bar, environment parity rule, Definition of Done gate | Self-validation pass found AI review gate and testing bar too vague to be enforceable, and no single merge gate tying sections together |

---

## 1. Foundational Principle

Every project loads this file before any code is written. Claude (or any dev) never infers conventions — they're stated explicitly, every time.

**Action:** Save as `CODING_STANDARDS.md` in repo root. Duplicate core rules into `CLAUDE.md` so Claude Code loads them automatically each session.

---

## 2. Risk Tiers

Not every project deserves the same rigor. Apply the tier below, not maximum rigor by default.

| Tier | Example | Required |
|---|---|---|
| **Tier 1 — Spike/throwaway** | Quick prototype, one-off script | Formatting only |
| **Tier 2 — Internal tool** | Personal app, internal dashboard | Formatting + type-check + basic tests |
| **Tier 3 — Production/customer-facing** | Anything with real users or real data | Full CI, security scan, human review gate |

State the tier at the top of every project's README. This decision is made once, upfront, not improvised mid-project.

**Re-tiering trigger:** The moment a Tier 1 project gets a real user, real data, or gets shared outside its creator, it is re-tiered to Tier 2 minimum before further work continues. Scope creep is not an excuse to skip this.

---

## 3. Invariants (not tools)

Rules are outcomes, not brand names — tools change, invariants shouldn't.

- Code is auto-formatted; no manual formatting debates
- No code merges without passing type-checks (where the language supports typing)
- No secrets, keys, or credentials committed to source, ever
- No PR merges without automated tests passing (Tier 2+)
- No known-critical-CVE dependency shipped without a documented waiver

Pick the actual tool per stack (Prettier, ESLint, Ruff, etc.) at project setup — it's an implementation detail, not a standard.

---

## 4. Language Convention Rule

Follow the **idiomatic convention of each language** — don't force a single global rule across ecosystems.

| Language | Convention |
|---|---|
| Python | snake_case |
| JS/TS | camelCase |
| Go | MixedCaps |

Forcing one convention everywhere produces code that looks wrong to anyone who knows that ecosystem.

---

## 5. Automated Enforcement (Tier 2 & 3)

| Layer | Purpose |
|---|---|
| Formatting | Zero style debate |
| Linting | Catch bad patterns |
| Type checking | Catch errors before runtime |
| Security scanning | Catch vulnerable dependencies |
| Pre-commit hooks | Block bad commits locally |
| CI pipeline | Block bad merges |

---

## 6. AI-Specific Review Gate (Tier 2 & 3 — critical)

Automated checks do **not** catch:

- Hallucinated packages or APIs that don't actually exist
- Logic that passes tests (including AI-written tests) but is subtly wrong
- Over-engineered solutions to simple problems
- Unnecessary dependency bloat

**Rule:** Any AI-generated code for Tier 2+ projects gets a human read-through before merge, using this checklist:

- [ ] Every new package/library was manually verified to exist on its registry (npm/PyPI/crates.io) and has recent maintenance activity — not just trusted because it was suggested
- [ ] Simplest-solution check: could this be done with fewer moving parts / no new dependency?
- [ ] Logic was traced by a human for at least the core path, not just "tests pass"
- [ ] If AI also wrote the tests, at least one test was manually checked for actually testing the right thing (not just asserting the code's own output)

**Sign-off:** Reviewer initials + date recorded in the PR description. No initials, no merge. This is what makes the gate auditable later, not just a one-time good intention.

AI-written code and human-written code are not equivalent risk — treat accordingly.

---

## 7. Security & Currency

- Verify against current official docs before implementing anything in fast-moving areas (auth, cloud SDKs, frontend frameworks) — don't rely on memory alone
- Environment variables / secrets manager only, never hardcoded
- Input validation required by default on user-facing input, not opt-in

---

## 8. Testing Standard (Tier 2 & 3)

- Tier 2: core logic covered by basic unit tests — aim for the main "happy path" of each function, not edge cases
- Tier 3: unit + integration tests required; "critical path" = anything touching money, auth, or user data — these need explicit test cases, not just coverage percentage
- A failing test blocks merge — no "fix it later"
- Dev/staging/prod configs are kept in sync structurally (same variables, different values) — config drift between environments is treated as a bug

---

## 9. Accessibility & Performance (Tier 3, any UI)

- Keyboard navigable, sufficient color contrast, semantic HTML
- No unbounded re-renders / obvious performance regressions before shipping

---

## 10. Exceptions

Any deviation from this standard is documented inline:

```
# STANDARDS-EXCEPTION: [what] — approved by [who] — revisit by [date]
```

No exception is permanent by default. Undated exceptions are treated as bugs.

---

## 11. Governance

- This document has a named owner (above) responsible for keeping it current
- Reviewed every 6–12 months, or immediately after a major tool/language shift
- Every change logged in the changelog (Section 0) with a reason

---

## 12. Definition of Done (Tier 2 & 3)

Nothing merges unless all of these are true at once — this is the single gate that ties every section above together:

- [ ] Formatted, linted, type-checked — clean
- [ ] Tests passing (Section 8 bar met)
- [ ] No secrets in code
- [ ] AI review checklist signed off, if AI-generated (Section 6)
- [ ] No undocumented exceptions

If any box is unchecked, it's not done — it's in progress.

---

## 13. Quick-Start Checklist

- [ ] State the project's risk tier
- [ ] Copy `CODING_STANDARDS.md` / `CLAUDE.md` into repo root
- [ ] Pin language + framework versions
- [ ] Set up formatter/linter/type-checker for the tier
- [ ] Set up CI pipeline if Tier 2+
- [ ] Confirm no secrets in code, `.env` in `.gitignore`
- [ ] Human review gate for AI-generated code if Tier 2+
