# Validate is the complete gate

{#m-9f4e1c} Validate needs to incorporate current runtime coverage and module validation, and its pass must mean all these checks passed:

### 1. Project and index are valid

- Project settings parse and are internally valid; configured paths exist where required, stay inside the project, and use supported languages.
- The index reflects current files. Missing or stale index data is rebuilt or reported as a failure; it is never treated as proof of a pass.
- Sidecars and their target files are valid. Sidecar directives resolve to real source regions without editing the target file.
- Generated-file declarations resolve uniquely, and generated Concord markers match their declared source.

### 2. Identities, immutability, and provenance are intact

- Every artifact ID is well-formed, unique, and of the correct kind. There are no duplicate, placeholder, malformed, or reused retired IDs.
- Spec and motive integrity ledgers exist and match the exact immutable content, roots, and flags recorded for each active ID. Deleted IDs are retired and cannot be reused.
- Every spec statement has valid provenance. Current Concord permits <arch roots as well as motive roots, so requiring every spec to trace to a #m- would be a deliberate tightening of the existing contract.
- Every human motive is self-contained and immutable, and its supersession references resolve without cycles.
- A superseded motive’s obsolete derived specs and their now-invalid implementation/test relationships have been removed or replaced, leaving no dangling references.

### 3. Relationships are complete and resolve correctly

- Every Concord reference resolves to the right artifact kind and is current: spec roots and inclusions, motive derivations and supersession, guidance references, implementation links, test links, and hand-check links.
- No reference points to a missing or ambiguous tag, removed test, or stale legacy identity.
- Code relationships are region-scoped. File-wide relationships fail unless the design intentionally retains a specific exception; a general allow flag should not let an ordinary validation pass.
- Scope and indentation rules produce unambiguous ownership for each directive group.
- @proves groups resolve to the test units whose source they cover; each unit test has valid proof relationships.

### 4. Code and tests have complete structural coverage

- Every in-scope executable code region belongs to a persistent #im- implementation group. “Every bit of code” here means executable source regions; comments and blank lines do not form implementation regions.
- Every implementation group links to the spec statement or statements it implements.
- Every implementation region has a specific #ut- test-unit link. A link to an integration test, a test file, or an unresolved legacy test ID does not substitute.
- Every unit test has a stable #ut- ID, belongs to exactly one module, and verifies exactly one implementation region in that same module.
- Every unit-test relationship reaches the spec it is intended to verify: the test’s @proves relationship and its unit-to-implementation relationship must agree with the implementation’s spec links.
- Integration tests may span modules but stay unassigned and never satisfy unit-test coverage.
- If the intended guarantee is also every spec is implemented and tested, then each active spec statement must have implementation and test evidence. The existing not-yet-implemented exception must be removed or treated as a visible failing gate item.

### 5. Runtime coverage is complete and current

- Every in-scope executable source region is observed in a completed coverage measurement.
- Unclassified, unexecuted, “covered but unspecified,” malformed or stale review entries, and unmeasured execution all fail validation.
- A test link alone is not proof that the test ran the code. Runtime coverage records must support the claim.
- A cached measurement is usable only if Concord can establish that its code, tests, specs, relationships, configuration, dependencies, and runner inputs are still current. Missing or uncertain evidence triggers remeasurement or failure.
- A partial or failed test/coverage run cannot produce a pass. If dependencies cannot be measured safely, the affected set expands or validation falls back to a full run.

### 6. Modules are valid

- An accepted module map exists; if module validity is a project guarantee, missing configuration cannot count as a pass.
- Each module is a durable directory root. Roots do not overlap or nest, every assigned file belongs to one module, and every module-owned spec, code, and unit-test file is physically under its module root unless an explicit permitted source-file exception applies.
- No module-level #s-, #im-, or #ut- tag is shared across modules, and no such relationship crosses a module boundary in either direction.
- Every current module-level artifact has exactly one module owner. Integration tests remain unassigned.
- Module dependency edges are recomputed from current dependencies. Cycles fail; dynamic, ambiguous, unresolved, unsupported, or out-of-project dependencies are reported as unexamined evidence and fail rather than being assumed absent.
- Generated output and sidecar ownership follow their declared source and target module.

### 7. Other required checker guarantees hold

- Guard lines, pointers, observations, hand-check references, and other checker-managed records are valid and current.
- Every checker finding designated as blocking fails the gate; no finding can be quietly omitted from the refusal policy.
- Human review workflows—such as conflict review or semantic assessment of whether assertions truly prove behavior—must be clearly reported as unverified unless their evidence is recorded. Concord can validate links and execution; it cannot mechanically prove that a test’s assertions express the correct interpretation of human intent.

That last distinction matters: the gate can guarantee that relationships exist, tests execute regions, and required evidence is recorded. It cannot claim mathematical proof that implementation or assertions are semantically correct.
