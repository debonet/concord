# Artifact remapping

Statement ids: complete

## Purpose

Apply explicit identity and reference migrations to the indexed Concord project.

## Observable Behaviour

* {#s-q3b9vc <arch,m-97esna,m-xaxdow} **Assigning ids.** `concord remap` replaces every placeholder of every line type in the specs under the project's declared spec directories with a fresh id of its type, rewriting in place each spec that held one and changing no other character of it beside the root references it stamps (`specs/specification-roots.md`) and the retyped references it re-aims (`specs/artifact-markers.md`, Retyping a spec); a placeholder written inside a code span or a fenced code block, such as `{#s-?}` or `{#m-?}`, is not a placeholder and stays as written. 
* {#s-2deigh <arch} Each fresh id is the placeholder's type letter,
  `-`, and a body of six characters drawn from `a` to `z` and `0` to `9`
  by a cryptographically secure random source; no marker anywhere in the
  tree holds that body under any type letter before the run, and the run
  gives it to exactly one placeholder.

## API

* {#s-qanmto <m-x6ducn} Remapping operations consume the configured source reader and indexed model, return the set of required artifact writes and user-visible remap results, and preserve identities that the migration contract says are stable.
* {#s-7b4e2c <arch} `faRemapOperation()` imports its required model, root-analysis, identity-preflight, marker-edit, id-minting, reference-rewrite, reader, and text/path capabilities from their responsibility modules and returns `{fzAssign}`; it accepts no generic dependency object.
* {#s-4c06a8 <arch} The remapping operation uses `IdMinter` and `fasBodyTaken` from artifact-id-minting for globally unused artifact IDs.
* {#s-prlvd3 <m-x6ducn} The `remap` command owns invocation, output, and application of the operations returned by the remapping library; the library does not parse process arguments.
* {#s-2v19xc <m-x6ducn} The remapping interface is provided by `scripts/artifact-remapping.js` and exports the factory and operations defined above.
* {#s-mx8jeo <arch} `fzAssign(reader, fWrite, bMigrateImplementationIdentities)` consumes the reader and write callback, builds its model through `faInputForReader` and `faModel`, and runs the preflight, identity, reference, observation, and integrity operations from their named responsibility modules.
* {#s-59mrx2 <arch} The remapping composition imports `faRoots` from specification-roots; `IdMinter` and `fasBodyTaken` from artifact-id-minting; `fvsPreflightImplementationIdentity` and `fvsLineImplementationIdentity` from implementation-identity-remapping; `faAssignTestIdentity` from test-identity-remapping; specification edits from specification-remapping; code and test-reference rewrites from artifact-reference-remapping; observation edits from observation-remapping; and integrity reads and writes from specification-integrity.
* {#s-l1z6pu <arch} `fzAssign` returns its output lines and applies source edits through the supplied reader and write callback; an identity preflight error aborts before any project write.
* {#s-4p6w8y <arch} `remap --restore-retired <s-id>` delegates to specification-integrity recovery and does not mint or rewrite any specification, implementation, or test identity.
* {#s-q3m7a2 <arch} For each retyped reference rewritten by `concord remap --assign`, the command prints one line `<file path>:<line>  <old id> -> <new id>`.

## Dependencies

* `specs/relationship-index.md` defines the indexed model remapping consumes.
* `specs/specification-roots.md`, `specs/implementation-region-index.md`, and `specs/test-identity-analysis.md` define the model and identity capabilities used by remapping.
* `specs/artifact-id-minting.md` defines the shared ID allocator used by remapping.
* `specs/implementation-identity-remapping.md`, `specs/test-identity-remapping.md`, `specs/specification-remapping.md`, `specs/artifact-reference-remapping.md`, `specs/observation-remapping.md`, and `specs/specification-integrity.md` define the focused operations composed by remapping.
* `specs/project-source-reading.md` defines the reader and write boundary used to apply remapping changes.
* `specs/command-architecture.md` assigns identity and reference migrations to `remap`.
