## What & why

<!-- What changed, and why. Link any issue. -->

## Risk tier
<!-- 1 = spike | 2 = internal | 3 = public/production -->
Tier:

---

## Definition of Done (Tier 2+)
- [ ] `./scripts/check.sh` passes clean
- [ ] No secrets in code
- [ ] No undocumented STANDARDS-EXCEPTION

## AI Review Gate (required if any code here was AI-generated)

> Automated checks confirm code *runs*. They do not confirm it *makes sense*.
> These four are the failure modes CI cannot catch. Do not tick without checking.

- [ ] **Packages verified real.** Every new dependency was opened on its registry (npm/PyPI/crates.io) and has recent maintenance. Not trusted because it looked plausible.
- [ ] **Simplest-solution check.** Could this be done with fewer moving parts, or no new dependency?
- [ ] **Logic traced by a human.** Core path read and understood — not just "tests pass".
- [ ] **Tests actually test something.** If AI wrote the tests, at least one was checked for asserting correct behaviour rather than merely echoing the code's own output.

**Reviewer initials + date:** ______

<!-- No initials, no merge. This is what makes the gate auditable in 6 months. -->

## Touches sensitive surface?
- [ ] Money / auth / user data / external network calls — if any ticked, this needs a closer read.
