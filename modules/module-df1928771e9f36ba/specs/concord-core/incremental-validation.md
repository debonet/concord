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

## Result

* {#s-n1onkx <arch} The incremental report names the supplied inputs, changed and deleted tags, affected artifacts, checks performed, whether a full-validation fallback occurred, and the result.
* {#s-kfaikz <arch} A successful incremental result is explicitly labeled incremental validation and does not claim that ordinary full validation was run.
* {#s-9lpx7a <arch} Without `--changed`, `concord validate` remains the full project gate and retains its existing behavior and options.

## Dependencies

* `specs/validation-policy.md` defines gate findings and refusal behavior.
* `specs/relationship-index.md` defines indexed artifacts and resolved relationships.
* `specs/project-relationship-context.md` defines project source parsing and relationship context construction.
* `specs/parse-cache.md` defines cache fingerprints and the recognized-input fast-check.
* `specs/module-validation.md` defines module ownership and module-map invariants.
