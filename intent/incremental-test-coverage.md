{#m-k8p3qv}
testing is taking too long. DO this:

```text
Implement safe incremental test and coverage runs that reuse results only when Concord can establish that the relevant inputs are unchanged.

Follow Concord’s specs-before-code process. First inventory the test commands, coverage runner, persisted measurements, Concord indexes, and dependency information. Update the specifications to define incremental selection, reuse, invalidation, reporting, and fallback behavior. Then run `bin/concord remap` and `bin/concord validate`; implement from those specs. Add tests and documentation, run the full test suite, and run `bin/concord validate`.

## Goal

A change to one part of a project should not require rerunning tests that can be shown to be unaffected. Keep the ordinary full test and coverage runs as the authoritative fallback.

Choose command names that fit Concord’s command structure. Support incremental test execution and incremental coverage measurement. Preserve existing `npm test` and `concord spec-coverage` behavior as full runs unless the specifications explicitly define otherwise.

## Safe reuse

Persist enough information from a completed full run to determine whether a prior test result is reusable. At minimum, account for:

- Test file contents and test-unit identities.
- Source files reached by each test, including code reached through child processes where collection is supported.
- Relevant specifications, implementation and test links, module ownership, static dependencies.
- Test configuration, setup files, environment, runner version, command arguments, and other shared inputs that can affect results.
- The coverage data and source content associated with each result.

Use content hashes or equivalent immutable repository object identities to establish unchanged content. Modification time and file size may be used as a quick hint, but must not by themselves prove that a result is reusable.

A test may be reused only when its test, relevant source and specification inputs, configuration, and dependency relationships are unchanged. A coverage record may be reused only when the measured source and the test execution evidence that produced it remain valid.

## Selecting tests and coverage work

Use Concord’s indexed relationships and recorded execution dependencies to find candidate tests for changed files, tags, specifications, implementation regions, and modules. Include tests affected through transitive dependencies. Preserve the distinction between unit and integration tests.

The selection must be conservative. If a dependency is dynamic, a child process is unmeasured, the index is stale, a relevant configuration changed, or an input cannot be resolved, run the broader affected set or fall back to the full suite. Never assume that an unknown dependency is absent.

For incremental coverage, produce a complete project view only when reused records are valid for the current inputs and changed or added regions have been measured. Otherwise label the result partial or fall back to a full measurement. Do not present a partial measurement as a full coverage pass.

## Reporting and persistence

Report the requested inputs, tests executed, tests reused, invalidation reasons, unresolved dependencies, fallback behavior, and result. For coverage, also identify the source and test records reused from prior runs and the measurement revision.

Persist results atomically. A failed or interrupted run must not replace the last completed result with an incomplete one. Provide a way to discard incremental test and coverage caches and force a clean full run.

## Verification

Add tests proving that:

- A no-change incremental run reuses valid results and executes no tests.
- A change to one source file reruns tests that depend on it, including transitive and Concord-linked cases.
- A change to a test, specification, shared setup, runner configuration, or dependency invalidates the appropriate results.
- Dynamic, unresolved, stale, or unmeasured dependencies cause safe expansion or a full-run fallback.
- Changed, added, and deleted files update the persisted dependency and coverage data.
- Interruptions and failures preserve the last complete result.
- Incremental coverage never claims completeness when any required data is missing.
- A forced full run rebuilds the baseline and agrees with incremental results.

Report measured wall time for full and incremental runs, along with counts of suites executed and reused. Do not weaken tests or validation rules to make the incremental path appear successful.
```
