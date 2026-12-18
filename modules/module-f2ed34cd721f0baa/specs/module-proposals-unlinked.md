* {#s-b3x9qp <m-h4v9kx} An accepted module map is invalid when a module root is missing, roots overlap, a current module-level tag is outside every root, or a module-level tag relationship crosses root boundaries.
* {#s-c5b8qd <m-h4v9kx} Accepted module-map schema version 2 stores each module as `id`, `name`, `purpose`, `directory`, and `dependencies`; it does not store artifact-id ownership arrays or ownership fingerprints.
* {#s-d3w9cx <m-h4v9kx} Proposal fingerprints cover the current indexed ownership evidence needed to validate a proposal, but an accepted module map remains current when tags, line positions, or relationships change without changing its declared module roots; the changed relationships are checked by module validation.
* {#s-d9k2w5 <m-h4v9kx} After proposal application, the agent completes structural file relocation and splitting before starting the selected-module worklist; the worklist then records Concord validation before behavior validation.

## Compatibility

* {#s-f7k3nm <m-h4v9kx} When `concord propose-modules --prompt` reads a schema-version-1 accepted map, it uses its module ids, saved names, purposes, and artifact-to-module assignments only as continuity hints for proposing directory roots.
* {#s-h6r2nk <m-h4v9kx} A module proposal defines each module with its stable id, saved name, purpose, one project-relative root directory, and direct dependencies; it does not enumerate specification, implementation, or unit-test ids as module ownership fields.
* {#s-j9p4fm <m-h4v9kx} Proposal validation derives all module-level tags and their relationships from the proposed directory roots and rejects a proposal with an uncovered module-level tag, overlapping roots, or a module-level relationship crossing root boundaries.
* {#s-k2v7wx <m-h4v9kx} The accepted module map persists each module's stable id, name, purpose, root directory, and reviewed module dependencies; it does not persist a signature of current tag membership or line locations.
* {#s-m7c4v2 <m-h4v9kx} Applying a proposal first performs all declared tagged-span moves in one atomic `concord move` batch; physical whole-file moves and code-aware file splits are then completed through the durable module worklist before the module is considered migrated.

* {#s-r3c7m1 <m-h4v9kx} Proposal remediation identifies each required whole-file relocation by its current source path and destination path, and identifies each mixed-file split by its source path and the module root for every moved artifact group; the agent does not infer semantic ownership from a directory name.
* {#s-t5j9q3 <m-h4v9kx} Before module work is marked complete, the fixer moves complete single-module files beneath their module root and splits mixed-module files so each resulting file belongs to exactly one module; integration-test files may remain outside module roots.
* {#s-v4n6jy <m-h4v9kx} The accepted module map is checked against current paths and relationships on every validation run; it is not marked stale merely because files change contents or tags change within a module root.
* {#s-v8n4x2 <m-h4v9kx} The model-assisted modularization process places every file belonging to a module beneath that module's declared root directory; this includes specification, source, unit-test, and helper files.
* {#s-x9p2qv <m-h4v9kx} Applying a complete accepted proposal writes module-map schema version 2 with the proposed directory roots and stable module metadata, and removes the old per-artifact ownership arrays and ownership fingerprint.
