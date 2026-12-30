# Incremental test execution

Statement ids: complete

## Commands

* {#s-bn7f4k <m-k8p3qv} A changed argument may be a Concord artifact tag or a project-relative file path; unknown or ambiguous tags, absolute paths, paths outside the project, and unknown paths produce a clear error and nonzero exit.
* {#s-cp8h5m <m-k8p3qv} With no reusable completed baseline, an unsafe index, or an incomplete dependency record, `concord test --changed` reports the reason and runs the full declared test suite.
* {#s-dq9j6n <arch,m-k8p3qv} `concord test --changed` obtains its completed baseline from a full `concord spec-coverage` run whose test suites completed successfully, which records per-test execution evidence as well as test results; coverage findings do not make otherwise complete test results unusable.
* {#s-er3k7p <m-k8p3qv} A `concord test --changed` result is labeled incremental or full-fallback and never claims that the ordinary `npm test` command was run unless it actually ran it.

## Selection and safe reuse

* {#s-2a5v8m <m-k8p3qv} Before reuse, Concord verifies a content identity for each relevant test file, executed or statically dependent source file, specification input, Concord relationship, module ownership record, shared setup file, runner/configuration input, and environment input; file size and modification time alone never establish reuse.
* {#s-9x2m7q <m-k8p3qv} During ordinary validation, Concord compares the current Git changed-file set with the completed runtime-coverage snapshot and rehashes only changed runtime inputs; unchanged inputs retain their recorded Git or content identities, unrelated intent/specification/documentation edits do not invalidate runtime coverage, and new, deleted or unresolved runtime dependencies trigger affected-test invalidation or the documented safe fallback.
* {#s-5m7q2x <m-k8p3qv} For a changed path absent from the runtime inventory, validation may reuse the snapshot only when its saved Git input digest still matches the current file bytes or its saved deletion marker still matches the file's absence; a changed or unrecorded executable input makes the snapshot stale.
* {#s-gt5n9r <m-k8p3qv} A clean tracked input may use its immutable Git object identity; a modified, untracked, or otherwise non-object-backed input uses a content digest computed from its current bytes.
* {#s-hu6p0s <m-k8p3qv} Concord selects every test unit whose recorded execution dependency, transitive static dependency, implemented specification, proof relationship, or module ownership intersects the changed input, and it runs a selected test file when any test unit in that file is selected.
* {#s-iv7q1t <m-k8p3qv} Test selection preserves unit and integration test identities; selecting or reusing an integration test never counts it as unit-test coverage.
* {#s-jw8r2u <m-k8p3qv} A dependency graph change, changed relevant specification or relationship, test identity change, or module ownership change invalidates every result connected to the changed records through the current Concord relationship index.
* {#s-kx9s3v <m-k8p3qv} A shared test setup, runner, package lock, environment declaration, coverage/test configuration, command argument, or runner-version change invalidates every result whose execution can depend on it.
* {#s-ly0t4w <m-k8p3qv} A dynamic or unresolved dependency, unsupported dependency reader, unmeasured child process, stale relationship index, or unresolvable relevant input causes selection to expand to all tests in the affected suite or to the full declared suite; it is never treated as evidence of no dependency.
* {#s-mz1u5x <m-k8p3qv} A test result is reusable only when its prior run completed successfully and every relevant input identity and dependency edge matches the current indexed project.

## Persistence and reporting

* {#s-na2v6y <m-k8p3qv} Incremental test records include the baseline revision, test-unit identity and file, relevant input content identities, resolved dependency edges, runner and configuration fingerprints, outcome, and execution evidence.
* {#s-ob3w7z <m-k8p3qv} The report names the requested inputs, tests and suites executed, tests and suites reused, invalidation reasons, unresolved dependencies, fallback behavior, wall-clock duration, and result.
* {#s-pc4x8a <m-k8p3qv} Incremental test state is written atomically only after all executed tests complete successfully; a failed or interrupted run leaves the last completed state unchanged.
* {#s-qd5y9b <m-k8p3qv} `concord clean` removes incremental test and coverage state; the next incremental request performs a full baseline run before any result can be reused.
* {#s-re6z0c <arch,m-k8p3qv} An incremental test report identifies the measurement revision from which reused results came and states that reused counts are not new test executions.
* {#s-hp5k2d <m-k8p3qv} The test environment fingerprint excludes per-invocation harness identifiers such as `CODEX_TOOL_CALL_ID`, which do not affect project test behavior, while retaining environment values that can affect test execution.
* {#s-n7q3w1 <m-k8p3qv} The test environment fingerprint also excludes the shell-maintained `_` command-path variable, whose value changes with the command used to launch Concord and does not describe project test inputs.
* {#s-5x8v2n <arch,m-k8p3qv} Test environment fingerprints exclude Concord per-command timing metadata (`CONCORD_TIMING_COMMAND` and `CONCORD_TIMING_ENTRY`), npm lifecycle labels (`npm_lifecycle_event` and `npm_lifecycle_script`), and shell nesting depth (`SHLVL`); these launch details are not project test inputs.
* {#s-v7k3p9 <m-k8p3qv} The shared environment fingerprint includes only `CI`, `HOME`, `LANG`, `LC_ALL`, `NODE_ENV`, `PATH`, `TZ`, and names listed by the optional `coverage.environment_variables` array; each listed variable's current value is part of the fingerprint, and project tests that depend on another environment variable must list its name there.
* {#s-q7f4w2 <m-k8p3qv} Full and fallback incremental test runs execute each declared suite using its normal discovery behavior and collect per-file records from the completed run.

* {#s-bnd060 <m-k8p3qv} Parser-cache invalidation rebuilds parsed-source records for changed files while retaining completed incremental test and coverage records.

## Per-test evidence invalidation

* {#s-84z9sn <m-cmxlc7,m-fna28a} A project-wide parser or environment fingerprint change is a signal to inspect affected records, not by itself proof that every test result and coverage record is stale.
* {#s-xx26e1 <m-cmxlc7,m-fna28a} When parser inputs change, Concord refreshes parsed records for affected files and compares each test unit's stable identity, parsed declaration span, proof relationships, and relevant implementation mapping; it invalidates only test records whose parsed or mapped evidence changed.
* {#s-z1eas9 <m-cmxlc7,m-fna28a} Concord stores runtime execution evidence separately from parsed relationship and validation evidence, so it can recheck current spec, implementation, proof, and module mappings without rerunning a test whose execution inputs and coverage attribution remain unchanged.
* {#s-k1odke <m-cmxlc7,m-fna28a} Per-suite execution evidence records each configured environment variable value and the resolved identity and version of the test runner and declared command-line tools; a raw `PATH` change alone does not invalidate a test when every recorded executable still resolves to the same identity and version.
* {#s-9dmi11 <m-cmxlc7,m-fna28a} A changed declared environment variable invalidates the test records in suites that consume it, while an unresolved executable or dynamic subprocess whose behavior may depend on a changed environment invalidates only the tests or suite whose dependency evidence is uncertain.
* {#s-6r8ui9 <m-cmxlc7,m-fna28a} A changed shared input with no reliable per-test consumer map expands to its owning suite; it causes a project-wide fallback only when the expanded affected set meets the specified full-run threshold or the dependency boundary cannot be established.
* {#s-6ypess <m-cmxlc7,m-fna28a} Each test record persists the content identities, parsed test-unit identity, parser-derived mapping identity, suite-specific environment, resolved tool identities, dependencies, and execution result needed to evaluate that record independently of unrelated project-wide fingerprints.
* {#s-vo9wty <m-cmxlc7,m-fna28a} A saved record that lacks the per-test input fields required by the current evidence schema is not reused; Concord reports the missing evidence and performs the smallest safe baseline run, using the full suite only when no narrower safe baseline can be established.
* {#s-mmmu70 <m-cmxlc7,m-fna28a} Incremental reports identify which parser, environment, executable, relationship, or dependency identity changed, which records were invalidated or reused, and why any affected suite or project-wide fallback was necessary.
