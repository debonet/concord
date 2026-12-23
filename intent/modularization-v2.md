# Model-assisted modularization

* {#m-z2mod1} Design and implement a model-assisted Concord modularizer. The goal is to let an agent propose semantic module boundaries, then have Concord validate and help apply that partition.

* {#m-f2d814} When a model-assisted module proposal recommends splitting a specification because its statements belong to different modules, it must name an existing specification file in each receiving module for every resulting statement or coherent group of statements. Each destination must exist in the Concord index before the split begins, belong to the receiving module, be semantically appropriate, and have a brief reason for the fit in the proposal. A split must not create destination files or directories or route statements into a generic catch-all or generated/hash-named file. If no suitable pre-existing specification file exists, the proposal is incomplete and the split must stop before any move until a separate decision establishes an appropriate destination. Validate every destination against the pre-split index and the entire batch before moving anything. Apply an accepted batch with concord move, preserving the tagged statements, and apply none if any destination is invalid.

* {#m-odgdkr} Change Concord so every project using its modularization workflow gets readable, semantic module directory names. Keep each module's durable ID unchanged and separate from its semantic name, directory path, and artifact composition. Derive each new module directory slug deterministically from its semantic name as a lowercase, filesystem-safe, hyphen-separated name; do not ask the model to invent a hash-based path. Use the existing module parent when modularizing an existing project and Concord's specified default parent when a project has no module directories. Resolve slug collisions deterministically with readable suffixes and never rename a stored root when another similar name appears. Store the root in the accepted module map; a later display-name change must not silently rename it. Applying an accepted proposal must preflight module roots and moves and must not leave the accepted map partially updated. Provide an applicable migration for every Concord project with accepted hash-named module roots: derive slugs from saved names, preflight collisions, missing and unsafe roots and occupied targets, update path-dependent references, preserve IDs and integrity hashes, and refuse all changes when any move is unresolved. Already-readable roots must not move, and projects without a map use readable roots at their next modularization.

  Use Concord’s specs-before-code process: first update the specifications and migration guidance, then run `bin/concord remap` and `bin/concord validate`, then implement from those specs. Preserve all existing stable statement, motive, implementation, and test identities unless an obligation itself must be replaced under the immutability rules. Run the full test suite and `bin/concord validate` at the end.

  ## How the tool should work

  Concord has no model access. It should prepare a focused analysis prompt or context for the calling agent. The agent examines the project’s specs, code, tests, and dependencies, then returns a structured proposed module map. Concord validates that proposal and produces an actionable preview. Keep the semantic judgment with the agent; don’t claim static analysis can infer intent.

  The proposal should include, for each module:
  - A stable module ID and human-readable name.
  - Its purpose.
  - The specification IDs it owns.
  - The implementation IDs and files it owns.
  - The unit-test IDs and files it owns.
  - Its direct dependencies on other proposed modules.

  It should also list integration tests that span modules, unresolved or dynamic dependencies, files that need splitting, and any assignment conflicts.

  Define a workflow for generating the prompt, validating a returned proposal, previewing it, and applying an accepted proposal. Concord must not silently apply a semantic proposal. It may automate unambiguous mechanical moves; when code extraction or ownership is ambiguous, return precise fixer instructions rather than guessing. Decide command names and durable storage locations based on Concord’s existing command and persistence design.

  ## Module definition to specify

  A module is a named, durable unit that owns a set of specification statements and the code and unit tests that implement and verify them.

  - A specification ID belongs to exactly one module. If an obligation must be separated across modules, replace it with narrower obligations; never rewrite an existing specification statement in place.
  - An implementation ID belongs to exactly one module and implements that module’s specification statements.
  - A unit-test ID belongs to exactly one module and verifies one implementation region in that module.
  - Specification, code, and unit-test files must not mix content owned by different modules. Split mixed files while preserving IDs and unchanged text wherever possible.
  - Integration tests may span modules. Keep them unassigned to any single module; they do not satisfy unit-test coverage.
  - A module may depend on another module. Dependencies do not transfer ownership of files, specification IDs, implementation IDs, or unit-test IDs.
  - Module dependencies are directed and must form a DAG. Detect cycles, report an actionable cycle path, and reject the proposed partition until it is merged or refactored to remove the cycle.
  - Module identity and name must survive changes to its specification composition. Do not derive a stable module ID or saved name from its current set of specification IDs.

  Define how Concord validates ownership, file purity, implementation and unit-test coverage, and dependency acyclicity. Static dependencies that cannot be resolved must be reported as unexamined evidence rather than assumed absent.

  ## Applying a proposal

  Specify what Concord can safely automate:
  - Move unchanged specification statements between files while preserving their exact text, IDs, roots, and flags.
  - Move whole code or test files when ownership is unambiguous, updating statically resolvable references.
  - For mixed files, produce a split plan that preserves stable IDs and identifies import, test, or specification work a fixer must perform.
  - Never change an implementation ID because its file or location changes.
  - Never assign a cross-module integration test to one module just to make the partition pass.

  Keep proposal review and application integrated with Concord’s existing modularization review gate, decisions, and human-intent recording. A decision to defer or decline one proposal must not hide a different proposal.

  ## Required review

  Inspect the current modularization graph builder and recommendation rules. Identify which assumptions must change so valid cross-module dependency edges no longer collapse all dependent modules into one inferred module. Keep module membership separate from dependency relationships.

  Test proposal validation for:
  - Disjoint and complete ownership of spec, implementation, and unit-test IDs.
  - Mixed spec, code, and test files.
  - Cross-module integration tests.
  - One-way dependencies and dependency cycles.
  - Stable module identity and names after module composition changes.
  - Applying and rechecking a proposal without changing preserved IDs.
  - Unresolved or dynamic dependencies.

  First test proposal generation and validation against Concord’s own source as a preview. Do not apply a broad Concord refactor merely because the tool produced a proposal; follow Concord’s review and approval workflow.

  The main definition change is that dependencies are allowed relationships between modules, not evidence that the modules are the same module. Ownership stays disjoint; dependency edges form a DAG.

* {#m-1eac59} USER: "Yes, make this work.

IMPORTANT: separate module validation from module proposal.

So one command should be propose modules, and an entirely separate comand should validate modules.

Valid modules:
* have no shared #s-, #im-, #ut- tags
* have no shared files
* have no cyclic dependencies

Proposed modules should ideally not have the cylic dependencies, or at least should have a path do eliminating the cycles"
