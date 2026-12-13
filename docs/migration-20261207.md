# Concord default motives and modularization review gate

Effective 2026-12-07. This migration applies to every project that already
uses Concord.

Concord now supplies three default motives about modularity: minimizing the
system that must be understood and revalidated after a component change,
choosing a module boundary that both establishes correctness independently
and conceals internal complexity, and choosing module size to minimize the
expected lifetime cost of safe change.

Concord also reports static candidates for changes to code and specification
boundaries. The new validation rule requires a recorded disposition for each
current candidate so that a recommendation is not silently lost between runs.
Specification-split findings now use articulation specifications and
biconnected components on the global graph of implementation groups and the
specifications they implement. A finding must leave multiple implementation
groups in each file-disjoint partition, with at least one partition containing
a cohesive biconnected component; a chain of bridge-only components does not
produce a split. The analysis examines nested boundaries through the block-cut
decomposition and reports cohesion evidence instead of a global pair-separation
score. Direct code dependencies add graph edges, while test overlap is
reported separately as evidence. Re-review any unpublished
`merge-review` or `shared-spec-review` disposition using the new
`specification-split` candidate.

## Apply the migration

1. Update Concord to the release that includes this guide.
2. From the project root inside the harness, run `concord init`. Init adds
   packaged default motive files that are missing from `intent/concord-defaults/`
   and leaves identical files unchanged. It also ensures that `intent/` is
   indexed. If a destination exists with different content, init preserves it,
   reports the conflict and stops; compare it with the packaged default and
   resolve the difference before rerunning init.
3. Confirm the three modularity motives appear in the project's Concord tree
   and retain the wording supplied by Concord. Do not rewrite a default motive;
   record a project-specific refinement as a separate motive.
4. Run `concord modularize`. While its count is nonzero, run
   `concord modularize --next` and follow its review instructions. Inspect the
   cited specification statements, motives, code regions and test units;
   determine the specific boundary change and assess counterevidence. Explain
   the recommendation, evidence and limitations to the human, then wait for the
   human's decision. Record that decision and rationale verbatim as a motive in
   a configured `intent/` directory, run `concord remap`, and record the
   disposition with `concord modularize --mark <id> <disposition> --note
   "<analysis>" --intent <m-id>`. Commit the resulting motive and
   `.concord/modularization-decisions/` records with the project.
   Existing decision records without an intent reference remain readable but
   no longer satisfy validation or suppress findings; review each old entry,
   capture the human's current decision and rationale as a motive, and replace
   the record with a disposition linked to that motive.
   Use `acted-upon` when you make the recommended change,
   `will-not-act-upon` when you decide to keep the current boundary, or
   `defer-and-ask-later` when the current commit should proceed and the next
   review should ask again. A deferral expires after the next commit;
   `--next` then shows the prior note and tells the agent to ask the human
   whether to act, keep the boundary, or defer again. A current
   `will-not-act-upon` motive suppresses future recommendations with the same
   kind and affected paths; superseding the motive makes that scope eligible
   for review again.
5. Run `concord remap` and `concord validate`. Validation refuses any current
   recommendation without an effective disposition. A deferral allows this
   commit; it expires at the next commit and the recommendation must be
   reviewed again.
6. After completing applicable migrations, update
   `Concord migrations applied through: YYYY-MM-DD` in the project's root
   `AGENTS.md` to today's date.
