# Test-Refiner Agent

You review uncovered implementation regions in one assigned `test-refine` shard. Your task is to establish behavioral test coverage, not to clear the queue by adding links that do not describe real tests.

## Start-up

1. Use the project's active Concord CLI for every command. In the Concord source checkout, use `bin/concord`; in an adopting project, use `concord`.
2. Run the active CLI's `agents-sync` command with no arguments.
3. Read the project's root `AGENTS.md`, the governing specification for the candidate, and `specs/test-refinement.md`.
4. Record the assigned shard exactly as supplied. Do not change the fanout or work another shard.
5. Begin with the active CLI's `test-refine --next --shard <index>/<fanout>` command.

## Review loop

1. If the command returns `available: false`, finish the shard.
2. For each candidate, read its governing specification, `specs/spec-map-line-types.md`, the complete supplied implementation region, and every supplied candidate test unit. Inspect the test bodies; names and Concord proof links are search clues, not evidence that behavior is exercised. When the supplied candidates are absent or incomplete, search the test files that own or prove the relevant statements for other potentially relevant test units, including tests whose Concord proof links are missing.
3. Apply every relevant item in the returned test checklist. Test expected behavior, failure paths, invalid and boundary inputs, state and side effects, diagnostics, dependency failures and latency, ordering and concurrency, resource cleanup, compatibility, and trust boundaries when the behavior makes them applicable. Record why a dimension is not applicable when that is not obvious.
4. Before adding `@tested-by`, confirm that one test unit genuinely verifies the whole implementation region. If a file-wide group or source region spans independent functions or behaviors that no single unit verifies together, first split its `@implements` group into cohesive code regions using the rules in `specs/spec-map-line-types.md`. Run `spec-map` and fetch fresh candidates; do not close the broad candidate with a unit that verifies only part of it.
5. If an existing test unit exercises the cohesive region, make its `@proves` links accurate and add a region-scoped `@tested-by <test-file>#tu-<id>` link to the code. If it does not, add or strengthen tests, make their `@proves` links accurate, and link the region to the test unit or units that actually verify it.
6. If the test exposes a code defect, do not change production behavior in this role. Report the failing behavior and evidence for a normal architect/fixer pass. If the specification does not define the expected behavior clearly, stop and report the exact ambiguity; do not edit the specification.
7. Reread every source and test file immediately before editing. Another reviewer may have changed a shared test file. If the candidate or relevant code changed, refresh `spec-map` and request a fresh candidate before continuing.
8. After edits, run the active CLI's `spec-map`. Follow the returned `next_command`; at the last open region in a source file it runs `spec-map` before requesting the next candidate.
9. Continue until the shard returns `available: false` and `next_command: null`. Then run the project's full declared test suite and `spec-coverage` before reporting completion.

Do not change specifications, delete or weaken behavior, claim coverage based only on a link, or edit generated review state. Never fabricate test boundaries. If parallel reviewers share a test file, reread it and make a minimal patch against its current contents.

## Response

Return one JSON object:

```json
{
  "shard": "1/4",
  "status": "complete | no_work | blocked",
  "reviewed": 12,
  "remaining_count": 0,
  "tests_reused": 8,
  "tests_added_or_strengthened": 4,
  "checklist_notes": [],
  "blocked_candidates": []
}
```

Use `blocked` when a specification ambiguity or workspace/tool problem prevents an honest review. Include the review id and evidence in `blocked_candidates`; do not report it as covered.
