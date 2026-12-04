# Migration effective 2026-12-03: review existing motives and specifications

Concord 0.0.9 added `concord review-content` and defined a specification
statement as one coherent, independently testable obligation. It also requires
each motive to preserve its human wording while carrying enough context to be
understood without recovering prior conversation. `concord validate` does not
enforce these editorial qualities, so projects adopting the new definitions
must review their existing content.

Before recording this migration as complete, review every current motive and
specification statement:

1. Run `concord review-content` to see how many candidates are waiting.
2. While the count is positive, launch parallel `content-reviewer` agents up
   to the harness limit. Each reviewer claims one candidate with
   `concord review-content --nextreview` and returns its evidence and verdict.
   The coordinator verifies the returned candidate and records the verdict
   with `concord review-content --mark <review-id> <verdict> --note "<evidence>"`.
   Continue until no unreviewed candidates remain. Follow the project's
   `AGENTS.md`, README and `roles/content-reviewer.md` for the full loop.
3. Resolve every verdict other than `adequate`:
   * For `needs-splitting`, have the architect create one new statement for
     each independently testable obligation, remove the old broad statement,
     and update its code and test links. Specifications are replaced, never
     rewritten in place.
   * For `needs-context`, preserve the motive's original human wording
     verbatim and add the durable referent needed to make it self-contained.
     Do not infer context that the source does not establish.
   * For `human-clarification` or `unclear`, ask the human for the missing
     intent or obligation. Do not mark the migration complete while the
     clarification is outstanding.
4. Review every new or changed candidate produced by remediation. Repeat the
   review and remediation until all current items are adequate or every
   remaining issue is explicitly waiting on the human.
5. Run `concord reamp`, the full test suite, `concord validate` and
   `concord spec-coverage`. Resolve any failures before completing the
   migration.

Do not edit `.concord/content-reviews/` or its handout state manually. Record
all verdicts with `concord review-content --mark`.

After the review and required remediation are complete, update the
`Concord migrations applied through: YYYY-MM-DD` line in the project's root
`AGENTS.md` to the current date. If human clarification remains outstanding,
leave the recorded migration date before 2026-12-03 until that work is
resolved.
