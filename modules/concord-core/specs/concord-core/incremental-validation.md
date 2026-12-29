# Incremental validation

Statement ids: complete

## Purpose

Validate a requested portion of the project from a durable relationship
snapshot, while preserving the ordinary project-wide gate invariants.

## Command

* {#s-6lt364 <arch} `concord validate --changed <tag-or-file> [<tag-or-file> ...]` accepts one or more Concord tags or project-relative paths; one invocation may mix both forms.
* {#s-axxvxq <arch} The command rejects an empty input list, unknown or ambiguous tags, absolute paths, paths that escape the project root, and paths that are neither indexed project files nor valid changed-file paths; it identifies each rejected argument and exits 2 without writing project sources.
* {#s-hgg5s9 <arch} A tag argument resolves through the current project index to its owning file; a file argument resolves relative to the project root and identifies the indexed artifacts contained in that file.
* {#s-127wfi <arch} A file argument may name a deleted project file when a prior index snapshot contains that file; a deleted file without a prior snapshot is an invalid path.

## Durable validation index

* {#s-go6glv <arch} Incremental validation uses a versioned project snapshot containing the project configuration fingerprint, parser and language fingerprint, indexed project-file paths and fast-check metadata, parsed artifact identities and locations, relationships, and module-ownership data required by project-wide invariants.
* {#s-00apys <arch} The durable validation snapshot is stored under the Concord project cache and is removed by `concord clean`.
* {#s-q2ics7 <arch} A snapshot is usable only when its schema, project configuration fingerprint, parser and language fingerprint, and source-discovery configuration match the current project.
* {#s-bjdptb <arch} Snapshot validity checks use the same recognized-input fast-check as the parsed-source cache; file size, modification time, sidecar state, project settings, and parser fingerprint determine whether an unchanged file record can be reused.
* {#s-apekh3 <arch} A missing, stale, corrupt, incompatible, or incomplete relationship snapshot causes incremental validation to rebuild the required index from the current project and report that it fell back to full validation.
* {#s-h8x6hl <arch} If the current project cannot be fully indexed safely, incremental validation reports the failure and exits non-zero; it never reports an incremental pass using missing or partial index data.

## Incremental update and affected graph

* {#s-rgsb4s <arch} For every supplied existing file, incremental validation reparses that file and replaces its prior indexed artifacts and relationships; for every supplied deleted file, it removes that file's prior indexed artifacts and relationships.
* {#s-0qzdtr <arch} Incremental validation identifies additions, deletions, and changes to artifact identities, content, locations, and relationships by comparing the updated file records with their prior snapshot records.
* {#s-6j6qbn <arch} Starting from changed or deleted artifacts, incremental validation follows incoming and outgoing indexed relationships to collect specifications, implementation regions, test units, source files, and module records whose validation may be affected.
* {#s-j1y46h <arch} Graph expansion may stop at an indexed file boundary only when the current file's recognized inputs and parser fingerprint match the snapshot and its indexed artifact and relationship records are therefore reusable under the parsed-source cache fast-check.
* {#s-vilgpl <arch} The affected-set check evaluates specification coverage, code implementation and test-unit relationships, unit-versus-integration test rules, link validity, and module ownership for every collected artifact.
* {#s-91lbrr <arch} Incremental validation evaluates project-wide identity uniqueness, dangling references, module-map validity, and other project-wide structural invariants against the updated complete index without rereading unchanged source files.
* {#s-5th05m <arch} Incremental validation does not write source files, sidecars, links, or relationships; it may update its cache snapshot.
* {#s-j6p4r8 <arch} If the updated relationship snapshot cannot be persisted, validation expands the affected set to every current indexed artifact, reports full-validation fallback with reason `relationship index cache could not be persisted`, and bases its result on that complete in-memory index.

## Result

* {#s-n1onkx <arch} The incremental report names the supplied inputs, changed and deleted tags, affected artifacts, checks performed, whether a full-validation fallback occurred, and the result.
* {#s-kfaikz <arch} A successful incremental result is explicitly labeled incremental validation and does not claim that ordinary full validation was run.

## Dirty worklist

* {#s-d2v8qa <m-z7q4c2} `concord dirty <tag-or-file> [<tag-or-file> ...]` resolves and durably queues one or more current Concord tags or project-relative project files for incremental checking; it does not alter source files or run validation.
* {#s-q5f9da <m-z7q4c2} A dirty worklist remains intact after failed, interrupted, stale-index, or incomplete validation and is cleared only after the affected checks and project-wide indexed invariants pass.
* {#s-v6h2kn <m-z7q4c2} Dirty validation starts with queued files and tags, follows both the previous and current relationship graph to the changed artifacts and their dependent specs, implementation regions, unit tests, and integration tests, then checks that affected closure.
* {#s-a3j8wf <m-z7q4c2} Dirty validation checks project-wide identity uniqueness, dangling references, and module ownership against the complete current index without evaluating unrelated artifact-level requirements or rereading unchanged source files.
* {#s-t4c8mx <m-z7q4c2} When dirty roots or any old or current relationship cannot be resolved safely, the command reports the reason and expands to full validation rather than omitting a potentially affected artifact.
* {#s-g9w2rv <m-z7q4c2} A motive-only change invalidates specifications rooted in that motive and the tests and implementation regions connected to those specifications; it does not invalidate unrelated runtime coverage records.
* {#s-j6m5pc <m-z7q4c2} Index and runtime-coverage freshness is determined from per-file content and relationship records plus shared runner/configuration inputs; a project-wide relationship fingerprint change alone does not invalidate every test result.
* {#s-x8c3qf <m-z7q4c2} `concord validate --changed` performs the same affected-closure validation for its supplied roots without adding them to the durable dirty worklist; `concord validate --dirty` reports and clears only the queued work it successfully validates.
* {#s-9d72c4 <m-5f6e2b} When reading a schema-1 dirty worklist, Concord atomically removes only legacy internal module graph-node values matching `module:module-` followed by exactly 16 lowercase hexadecimal characters; it preserves all valid queued paths and artifact tags, persists the repaired worklist, and reports how many legacy values it removed.
* {#s-c3f8a1 <m-5f6e2b} A missing dirty-worklist record means no work is queued, but a malformed, unreadable, or unsupported-version record that remains after the specified legacy cleanup makes `concord dirty` and `concord validate --dirty` fail without overwriting or clearing that record.
* {#s-7e4b2c <m-5f6e2b} Concord never writes internal module graph-node values to the dirty worklist; only normalized project-relative file paths and valid stable artifact tags may be persisted.
* {#s-2cf8vn <m-5f6e2b} A completed full validation clears the durable dirty worklist after checking every current artifact, even when gate findings cause refusal; a run that cannot complete full validation leaves the worklist intact.
* {#s-xhrdsf <m-n4q5x2} When ordinary `concord validate` detects changed checkpoint inputs that are validation metadata rather than indexed source files, such as `concord.json` or files under `.concord/`, it explains why those inputs cannot be passed to `validate --changed` and runs full validation.

## Dependencies

* `specs/validation-policy.md` defines gate findings and refusal behavior.
* `specs/relationship-index.md` defines indexed artifacts and resolved relationships.
* `specs/project-relationship-context.md` defines project source parsing and relationship context construction.
* `specs/parse-cache.md` defines cache fingerprints and the recognized-input fast-check.
* `specs/module-validation.md` defines module ownership and module-map invariants.
* `specs/concord-set.md` defines mutations that automatically add dirty roots.
