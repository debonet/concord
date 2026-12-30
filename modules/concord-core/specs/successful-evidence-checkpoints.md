# Successful evidence checkpoints

Statement ids: complete

## Purpose

Reuse completed successful checks when their relevant project inputs remain
unchanged, and recalculate only affected evidence after a change.

## Checkpoint record

* {#s-rhsw7w <m-fna28a} Concord stores successful validation, test, and coverage evidence in a versioned project cache that `concord clean` removes.
* {#s-5pc144 <m-fna28a} Each persisted evidence record identifies its check and result, checker and cache schema versions, predecessor record, examined artifact identities, relevant content identities, relationship and module records, dependency edges, runner and environment inputs, and any runtime coverage evidence used by the check.
* {#s-1vo1o0 <m-fna28a} Concord writes a checkpoint atomically only after the complete requested check succeeds; a failed, interrupted, partial, or uncertain check never replaces prior successful evidence.
* {#s-yiljpl <m-fna28a} Evidence records are granular by check and artifact so invalidating one artifact does not discard records whose complete input sets remain unchanged.
* {#s-547d6f <m-fna28a} Deleting or rejecting an incompatible cache can require one complete baseline run; absence of evidence never counts as a pass.

## Fast freshness

* {#s-r8azd8 <m-fna28a} Before parsing project sources or launching tests, Concord checks whether saved successful evidence can be reused using the cheapest safe project-state and check-input identity available.
* {#s-j5wqsw <m-fna28a} For a clean Git worktree, Concord compares the current Git tree identity and check-specific configuration and tool identities with the saved checkpoint; commit identity and timestamps alone do not invalidate evidence.
* {#s-t9nvvu <m-fna28a} For a dirty worktree, Concord uses Git changed paths, the dirty-artifact journal, index freshness records, and file metadata to find candidate inputs, then recomputes content identities only for candidates that may have changed.
* {#s-u8d2zf <arch} A Git-changed candidate path that is absent from both the saved checkpoint inputs and the current worktree was already absent when that checkpoint was recorded and does not invalidate its evidence; an absent path present in the saved inputs remains a deletion candidate.
* {#s-2co0nv <m-fna28a} If every relevant input is established unchanged, `concord validate`, the default test command, and the default coverage command report reused successful evidence and launch no parser, test suite, or coverage measurement.
* {#s-jeesk8 <m-fna28a} A changed path that is not an input to a check does not invalidate that check; package version, commit id, timestamps, and unrelated documentation are ignored unless the check records a dependency on them.
* {#s-r9d7x3 <m-fna28a} Validation checkpoint candidate roots are the configured specification, intent, guidance, test, and executable coverage-source directories; a broader read directory does not make unrelated documentation a validation input.
* {#s-e2x8q4 <m-fna28a} Test and coverage checkpoint candidate roots exclude suite working directories; only declared test, specification, intent, guidance, and executable source directories make new paths candidates.
* {#s-tn5m8r <m-fna28a} When metadata cannot safely establish that a candidate is unchanged, Concord reads and hashes that candidate; if a dependency or input remains uncertain, Concord invalidates its evidence and expands the affected set.
* {#s-0vexf4 <m-fna28a} `--full` on validation, test, and coverage commands bypasses reusable evidence and performs the corresponding complete check.

## Affected work and fallback

* {#s-uejiax <m-fna28a} A motive change affects its derived specifications and evidence attached to those specifications; a specification or relationship change affects only linked implementations, tests, coverage, and module relationships reachable in the old or new index.
* {#s-wcxhet <m-fna28a} A source change affects tests that execute it or reach it through transitive static dependencies, plus coverage records for changed executable regions; a test change invalidates that test's result and coverage evidence.
* {#s-ezs63s <m-fna28a} A shared setup, runner, environment, dependency lock, or configuration change invalidates only checks that consume that input, as established by the recorded dependency inventory.
* {#s-lt93z1 <m-fna28a} Dynamic, child-process, unresolved, unsupported, or out-of-project dependencies expand the candidate set to the dependent suite and do not count as evidence that a test is unaffected.
* {#s-izfdav <m-fna28a} Concord runs the full declared test set when at least 60 percent of current test units are affected after dependency expansion; otherwise it runs only the affected set and reports the counts and percentage.
* {#s-nouup0 <m-fna28a} Concord may use a more conservative full run when a required index or evidence record cannot be safely updated, and reports the concrete reason and affected-set size that required the fallback.
* {#s-ofznxe <m-fna28a} A partial, failed, stale, or incomplete coverage update is not reported as complete project coverage and does not replace the last complete measurement.

## Commands and reporting

* {#s-dq3q6a <m-fna28a} `concord validate` reuses a current successful gate checkpoint, incrementally validates affected artifacts after changes, and performs the full gate when no safe baseline exists or the affected set meets the specified full-run threshold; `concord validate --full` forces the full gate.
* {#s-pn4lzd <m-fna28a} `concord test` and `npm test` reuse valid test evidence and run affected tests by default after a baseline; `concord test --full` and `npm run test:full` deliberately run the full declared project test suite.
* {#s-hffc34 <m-fna28a} In a Concord project, the `npm test` script invokes `concord test`, and the explicit `npm run test:full` script invokes `concord test --full` so both commands use the same declared suites and evidence records.
* {#s-ia6zkj <m-fna28a} `concord spec-coverage` reuses valid test and coverage records and measures affected tests by default after a baseline; `concord spec-coverage --full` deliberately performs a full coverage measurement.
* {#s-f0qtd0 <m-fna28a} Incremental validation reports requested inputs, changed and deleted tags, affected artifacts, checks performed, fallback reason, gate result, and elapsed wall time.
* {#s-kgegmr <m-fna28a} Incremental test execution reports changed inputs, tests executed and reused, invalidation and expansion reasons, fallback reason, result, and elapsed wall time.
* {#s-wrbysk <m-fna28a} Incremental coverage reports changed inputs, test and source records executed and reused, measurement revision, coverage completeness, result, and elapsed wall time.
* {#s-c174rr <m-fna28a} A no-change successful validation reports `Gate: pass (reused checkpoint <id>; no relevant inputs changed)`, `Checks run: 0`, and the number of checks reused.

## Dependencies

* `specs/incremental-validation.md` defines validation-index updates and affected graph checks.
* `specs/incremental-test-execution.md` defines per-test selection and reuse.
* `specs/spec-coverage.md` defines complete and partial runtime coverage.
* `specs/parse-cache.md` defines parsed-source metadata and invalidation.
