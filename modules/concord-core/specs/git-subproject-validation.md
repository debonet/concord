# Git Subproject Validation

Statement ids: complete

## Child module boundaries

* {#s-6g7x4p <m-6g7x4b} A parent module may declare a child-project boundary without transferring ownership of any artifact; the child project and its accepted module map remain authoritative for child files.
* {#s-6g7x4q <m-6g7x4b} A parent module directory cannot contain, overlap, or claim any file beneath a configured or detected child-project root.
* {#s-6g7x4r <m-6g7x4b} Parent validation resolves static imports into a registered child root to the child project id and child module id when the child map resolves the path uniquely; it reports the directed parent-module-to-child-module dependency without merging ownership.
* {#s-6g7x4s <m-6g7x4b} A static dependency into an unregistered nested repository, unresolved child path, ambiguous child module, or dynamic/unsupported dependency remains unexamined evidence and refuses the parent gate.
* {#s-4z8c1s <m-9c8e7q} A required child boundary is valid when its checkout exists, the child project id matches configuration, the child has adopted Concord, and its own required validation succeeds; an absent child module map is validated as one implicit whole-project module and is not itself a failure.
* {#s-6g7x4u <m-6g7x4b} Parent validation reports each required child validation result separately and fails if the child is missing, unadopted, invalid, incompatible, or not checked.
* {#s-0h2vqg <m-sirx20} For child validation, Concord runs `npm root --global` with the child project root as its working directory, reads `@debonet/concord` from that global npm root, and invokes that package's declared `concord` executable with `validate` and the child root as its working directory; it does not inspect or prefer a project-local package or a source checkout.
* {#s-2p3ff6 <m-sirx20} The globally installed package must have a readable, well-formed semantic version with the same major version as the parent Concord package, and its declared `concord` executable must exist; a missing global package, malformed version, incompatible major version, or failed command prevents child validation and reports the reason.
* {#s-slpbh2 <m-sirx20} Child validation may query the locally configured global npm root but never installs packages or contacts the npm registry.
* {#s-6g7x4w <m-6g7x4b} A parent validation command does not fetch, initialize, update, or modify a child project, its Git metadata, or its Concord files.

## Conversion and identity

* {#s-6g7x4x <m-6g7x4b} Converting a directory module into a Git subproject is a separate explicit migration that requires a human-supplied repository location and performs no remote creation, fetch, push, or publication.
* {#s-6g7x4y <m-6g7x4b} A conversion preflights all source files, module roots, child configuration, static references, and target repository state before changing files; any missing, overlapping, unsafe, or ambiguous item refuses the complete conversion.
* {#s-6g7x4z <m-6g7x4b} A successful conversion preserves the durable module id and semantic name and moves unchanged artifacts with their ids, immutable contents, roots, flags, and integrity hashes; available Git history is preserved by the documented migration procedure.
* {#s-6g7x50 <m-6g7x4b} Validation and modularization never create Git repositories, remotes, or child checkouts and never contact a remote Git host.


* {#s-6g7x5i <m-6g7x4b} A resolved parent-to-child dependency record identifies the target with the child's `project_id` and its local module id, so equal module ids in different projects do not collide.

* {#s-6g7x5h <m-6g7x4b} Conversion of an accepted directory module to a Git subproject is not a proposal-apply operation; it requires a separately approved migration procedure and a human-provided repository location.
* {#s-6g7x5m <m-6g7x4b} A parent module backed by a child project keeps its durable module id, semantic name, and directory equal to the child-project root; its parent-owned `source_files` list is empty, so the parent claims no child files.
* {#s-4z8c1t <m-9c8e7q} A child-project record with `module_id` is valid only when the parent map has exactly one module with that id and, when the child has an accepted map, that map has exactly one module with the same id and semantic name; without a child map, its implicit whole-project module is checked by child validation and is not persisted as a module identity.
* {#s-4z8c1v <m-9c8e7q} A statically resolved parent dependency into a child with no accepted module map is recorded against the child project id and its implicit whole-project module, without inventing or persisting a child module id.
* {#s-6g7x5x <m-k7v2q9} A child project's correctness is established from its own repository, specifications, tests, configuration, and declared external dependencies; its validation never clones or inspects a consuming project and never depends on consumer-owned files, specifications, or tests.
* {#s-6g7x5y <m-k7v2q9} Consumer-specific integration checks are owned and run by the consumer project and do not block child validation while the child satisfies its own contract; when a child changes its public contract, consumer adaptation and integration checks are separate work.
