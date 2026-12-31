# Model Assisted Modularization

Statement ids: complete

* {#s-1881f3 <m-1eac59,m-z2mod1} `concord propose-modules --preview <path>` displays the proposed module map, its remediation tasks, cycle paths, and proposal completeness without writing proposal state, changing decisions, or modifying project files.
* {#s-1c1f4c <arch,m-z2mod1} Each proposal file-split plan has a `source_path` and artifact groups, each with a `module_id`, `artifact_ids`, and project-relative `target_path`; it identifies artifacts that remain unassigned and states whether Concord can move them mechanically or a fixer must split source.
* {#s-f2d815 <m-f2d814} Each specification file-split artifact group names one project-relative `target_path` and a non-empty `destination_reason` explaining briefly why the existing specification file is semantically appropriate for the group's statements; every resulting statement belongs to exactly one explicit artifact group and destination.

## Semantic module directory roots

## Repository boundaries

* {#s-6g7x57 <m-6g7x4b} A module proposal distinguishes its semantic module boundary from its storage choice and labels each module as an in-repository directory or an independently versioned Git subproject.
* {#s-6g7x58 <m-6g7x4b} A proposal may recommend a Git-subproject candidate only with a rationale describing the benefit and affected dependencies; the proposal does not create a repository, remote, checkout, or child project.
* {#s-6g7x59 <m-6g7x4b} A parent proposal never moves, renames, splits, or assigns artifacts beneath a registered or detected child-project root; child-owned files and module identities are outside the parent proposal scope.
* {#s-6g7x5a <m-6g7x4b} Proposal evidence for a dependency into a child names both its stable project id and local module id when resolvable; unresolved or dynamic child dependencies remain explicit unexamined evidence.
* {#s-6g7x5q <m-6g7x4b} A proposal's `repository_boundary_recommendations` has exactly one entry per proposed module; each entry names `module_id`, `kind` (`directory`, `git-subproject`, or `git-subproject-candidate`), `reason`, and `affected_dependencies`.
* {#s-6g7x5f <m-6g7x4b} `concord propose-modules --apply` may apply accepted module ownership but never executes a repository-boundary recommendation; a Git-subproject candidate requires the separate explicit migration and repository location.
* {#s-6g7x5g <m-6g7x4b} Proposal `project_dependencies` exactly copies the current statically resolved parent-to-child dependency evidence, including source path, target path, child project id, child module id, line, and dependency kind; missing, invented, or changed evidence invalidates the proposal.
* {#s-6g7x5o <m-6g7x4b} When a current module is already backed by a registered child project, a new proposal preserves its module id, semantic name, and child-project boundary and does not recommend moving or converting its child-owned files again.
* {#s-6g7x5r <m-6g7x4b} A `git-subproject` proposal record copies the registered child `project_id` and `path` for its module; the `git-subproject-candidate` kind is advisory and does not claim an existing child project.
* {#s-6g7x5t <m-6g7x4b} The proposal project fingerprint includes each registered child project's id, normalized path, boundary kind, required status, and associated module id, so changing a child boundary invalidates a saved proposal.
* {#s-6g7x5z <m-k7v2q9} The module-proposal prompt treats each Git subproject as independently correct from its own repository, specifications, tests, configuration, and declared external dependencies; it must not make a proposed child depend on a consuming project's internal artifacts, and assigns consumer-specific integration checks to the consumer.

* {#s-wn6q87 <m-odgdkr} A model proposal supplies each module's stable id, semantic display name, purpose, ownership, and dependencies but does not choose a directory path; Concord derives each new module's initial directory root from its semantic name.
* {#s-bwdbbp <m-odgdkr} Concord derives a module slug by Unicode-normalizing the display name, lowercasing it, replacing each run of non-ASCII-alphanumeric characters with one hyphen, and trimming hyphens; an empty slug or a name that cannot produce a safe component is rejected rather than replaced by a hash.
* {#s-26b186 <m-modpar,m-odgdkr,m-21003a} Concord derives a new top-level module root by joining its selected configured parent with its semantic-name slug, and derives a nested module root as `<parent-directory>/modules/<slug>`.
* {#s-parstb <m-modpar} Changing `module_parent_directories` does not move or rewrite any existing accepted module root; each stored root remains authoritative, and the current setting applies only to newly proposed modules.
* {#s-bsdpeh <m-odgdkr} Concord resolves new-module slug collisions deterministically by sorting new module ids and assigning the unsuffixed slug to the first available id and then the lowest available `-2`, `-3`, and later numeric suffixes; all existing accepted roots are reserved and never renamed to accommodate a new module.
* {#s-c8w4m2 <m-odgdkr} When an accepted module map contains a hash-named legacy root, proposal preview and submission refuse with a direction to run `concord migrate module-directories` before starting another modularization; they do not carry the hash-named root into a new accepted proposal.
* {#s-ijoekj <m-odgdkr} Proposal preview and submission derive roots using the same indexed accepted-map snapshot and reject unsafe, duplicate, escaping, or occupied roots; a supplied proposal directory is accepted only when it exactly matches Concord's derived root.
* {#s-l5qcmt <m-odgdkr} Applying an accepted proposal preflights every derived module root and every planned move before changing files; an apply failure leaves the accepted module map unchanged, and no new root is created for a module whose moves failed.
* {#s-1ft9j8 <m-odgdkr} A module's durable id, semantic name, and stored directory root are independent values; changing a saved display name does not change its root, and changing an accepted root requires an explicit migration or a separately accepted modularization change.
* {#s-hym1gi <m-odgdkr} A derived module slug is at most 64 ASCII characters; Concord truncates the normalized base before adding a collision suffix so the final component remains within that limit.
* {#s-vn2k7f <m-91vrad} A specification split destination must be a regular Markdown specification file present exactly once in the pre-split Concord index and inside the receiving module root; use the stored root for a module in the accepted map, or the root Concord derives from the proposed module name and current project context when there is no accepted map.
* {#s-4j81xk <m-91vrad} For a first module map, Concord may use an existing derived module root when that root contains a pre-existing indexed specification split destination explicitly assigned to the module; it does not add a collision suffix solely because that destination already exists.
* {#s-pz3md8 <m-91vrad} Proposal validation rejects a specification split destination that is missing, ambiguous, absent from the pre-split index, outside the root resolved for its receiving module, a directory or non-specification file, or a generic catch-all, generated, or hash-named destination; absence of an accepted module map alone is not a rejection reason.
* {#s-jx51kn <m-91vrad} A first module proposal requires a specification split only when a specification file contains statements assigned to different modules; if no split is needed, the proposal does not require a file-split task or destination.
* {#s-21eb21 <m-f2d814} A proposal with no semantically suitable pre-existing indexed specification destination in a receiving module is incomplete; Concord reports that a separate decision is needed to establish an appropriate destination and does not apply any part of that specification split.
* {#s-aa3e22 <m-f2d814} Before applying a proposal, Concord validates every specification split destination against the same pre-move index snapshot and preflights the entire requested split batch; if any item is invalid or ambiguous, it applies no move and creates no file or directory.
* {#s-d91d58 <m-f2d814} An accepted specification split uses `concord move` only after the complete preflight succeeds, and the move preserves each statement's id, roots, flags, immutable text, and integrity hash without creating its destination file or directory.
* {#s-9eb8e4 <m-f2d814} The module proposal prompt instructs the model to choose and justify an existing indexed specification file in the receiving module for every resulting statement group; when no suitable file exists, it returns an incomplete split and requests a separate destination decision instead of inventing a path.
* {#s-4c9830 <m-f2d814} Concord validates that a specification destination reason is present and identifies a fit rationale, but does not claim that static validation proves the reason's semantic correctness; proposal review remains responsible for judging that fit.
* {#s-1j1f2g <arch,m-z2mod1} A model-proposal recommendation id is `mod-` plus the first 16 lowercase hexadecimal characters of SHA-256 over canonical JSON containing the current project fingerprint and normalized proposal; the same proposal against the same project has the same id.
* {#s-33563b <m-1eac59,m-z2mod1} When an accepted module map no longer matches the current source fingerprint, `concord propose-modules --prompt` presents its ids and names as continuity hints and builds proposal context from the current Concord index.
* {#s-3kzmb4 <m-z2mod1} A proposal fingerprint is computed from the current indexed artifact identities, relationships, source paths, and statically resolved dependency evidence; a proposal with a different current fingerprint is stale and cannot be reviewed or applied.
* {#s-4d13b9 <m-z2mod1} A project-local code dependency from one module to another is a directed dependency edge; it does not merge module ownership or transfer specification, implementation, file, or unit-test identities.
* {#s-4d7n2f <arch,m-z2mod1} Each proposal file-split artifact group declares application as mechanical or manual; Concord accepts a mechanical declaration only for a complete unchanged specification-statement move or an unambiguous whole-file move with every static path reference rewriteable.
* {#s-8b01e5 <m-modpar,m-1eac59,m-z2mod1,m-21003a} Proposal schema version 3 has `schema_version`, `project_fingerprint`, `scope`, `modules`, `integration_test_ids`, `unclassified_test_ids`, `unexamined_dependencies`, `remediation_tasks`, and `cycle_resolution_plans`; each newly proposed module has exactly one of `parent_directory` or `parent_module_id` in addition to its identity, name, purpose, ownership, and dependencies.
* {#s-453d53 <m-modpar,m-21003a} A new top-level module selects a `parent_directory` from the configured module parents, while a nested module selects an existing or proposed containing module with `parent_module_id`; Concord derives the root and the proposal does not invent a child path.
* {#s-bfe849 <m-modpar,m-21003a} Proposal preview and submission reject a new top-level module whose `parent_directory` is missing, unsafe, or not an exact configured parent, and reject a nested module whose `parent_module_id` does not resolve to a current or proposed module; findings identify the module and invalid parent.
* {#s-8cbad8 <m-modpar,m-21003a} The proposal prompt lists configured parents for top-level modules and asks the model to identify private child modules with `parent_module_id`; it forbids unconfigured parents and model-invented paths.
* {#s-f1d959 <m-21003a} A proposal may not change the `parent_module_id` of a module already present in the accepted map; moving a module between containing modules is a separate explicit migration.
* {#s-316756 <m-21003a} A proposed nested module names its containing module with `parent_module_id` and omits `parent_directory`; a proposed top-level module selects `parent_directory` and omits `parent_module_id`.
* {#s-85ba05 <m-21003a} Proposal preview and application validate the complete proposed module-parent hierarchy, child roots, dependency visibility, and directed dependency acyclicity before applying any move or writing the accepted module map.
* {#s-509e43 <m-21003a} Applying a proposal preserves every existing module id and directory root; a child module is recorded beneath its parent and receives a root derived as `<parent-directory>/modules/<readable-child-slug>`.
* {#s-4kyj0d <m-z2mod1} A proposal that reuses a persisted module id retains its saved name; changing that name requires a separate explicit name change.
* {#s-54432f <m-1eac59,m-z2mod1} A submitted model proposal enters the separate proposal review queue with a stable recommendation id, current evidence fingerprint, and remediation state.
* {#s-57e597 <m-sqqer8,m-go6er4,m-h3lqp9} The prompt instructs the model to use all three principles as criteria for choosing and explaining module boundaries, minimizing change impact and expected lifetime cost rather than maximizing the number of modules.
* {#s-5e58k8 <m-z2mod1} A model proposal contains a schema version, the current project-model fingerprint, and one record per proposed module with a stable module id, human-readable name, purpose, specification ids, implementation ids and files, unit-test ids and files, and direct dependency module ids.
* {#s-5rr0e7 <arch,m-z2mod1} The accepted module map is stored durably in `.concord/module-map.json` and records the map schema version, source fingerprint, current module records, retired module identities, module dependencies, integration-test identities, and unexamined dependencies.
* {#s-6ccnwp <m-z2mod1} A module id has the form `module-` followed by 16 lowercase hexadecimal characters, is unique across current and retired module records, and is rejected if it is already assigned to a different persisted module.
* {#s-75i09t <m-g3e2og} `concord propose-modules --prompt` writes no project files and emits compact context ending at `current_modules`; the prompt tells the model to retrieve additional evidence using Concord's existing commands.
* {#s-789134 <m-z2mod1} A proposal records each unresolved assignment, file split, or test refactoring as a concrete remediation task with affected artifact identities and its intended result.
* {#s-7j7fsr <m-z2mod1} A model proposal also lists cross-module integration-test ids, unresolved or dynamic dependency evidence, files needing splits, and assignment conflicts.
* {#s-19q3kw <m-1eac59,m-z2mod1} After the required human decision, `concord propose-modules --apply <recommendation-id>` writes the accepted target module map before manual remediation is complete.
* {#s-3vt8p9 <m-1eac59,m-z2mod1} Submitting or reviewing a model proposal does not change the accepted module map.
* {#s-8a998f <m-z2mod1} Integration tests are listed separately and assigned to no module; they do not satisfy unit-test coverage.
* {#s-8dd373 <m-1eac59} A module-owned specification, implementation, or unit-test file belongs to at most one module in a valid module map.
* {#s-9b0v9c <arch,m-z2mod1} A mixed specification file is split by moving complete unchanged statement blocks to the proposal's target files when text, ids, roots, flags, and heading context can all be preserved; a code or test extraction that is not a whole-file move remains fixer work.
* {#s-a252ec <m-1eac59,m-z2mod1} `concord propose-modules --apply <recommendation-id>` accepts only the current proposal whose proposal decision records `acted-upon` and a valid human motive.
* {#s-b8e94b <m-1eac59} A cycle in proposed module dependencies is accompanied by a concrete plan that removes at least one edge in each reported cycle.
* {#s-bak9pr <m-z2mod1} The prompt instructs the model to use `concord get` for batches of artifact ids when source text is needed, preserve existing module ids and names when their identity continues, and return the proposal as JSON without editing project files.
* {#s-c2x27z <arch,m-z2mod1} A proposal may reuse a current module id to preserve its identity and name or introduce a new unique module id; proposal validation never derives a module id from artifact membership.
* {#s-c6536b <m-g3e2og} The proposal prompt names the proposal schema and directs the model to retrieve exact artifact text, locations, relationships, and dependency evidence using existing Concord commands; it does not require reading Concord cache or proposal-state files.
* {#s-dpw59n <m-z2mod1} Applying a proposal may move a whole code or test file only when all module-owned artifacts in it belong to one module and every affected statically resolvable path reference can be updated unambiguously.
* {#s-ec1e2c <m-z2mod1} Proposal output groups every requested file split by source path, module ownership, artifact identities, and destination path.
* {#s-f7p165 <m-z2mod1} Applying a proposal moves unchanged specification statement blocks between files only when their complete text, ids, roots, flags, and required heading context can be preserved exactly.
* {#s-f956ca <m-1eac59,m-z2mod1} `concord propose-modules --apply <recommendation-id>` prints the automatic moves and remaining manual tasks and does not partially move files if a selected operation fails preflight.
* {#s-fec634 <m-1eac59,m-z2mod1} `concord propose-modules --submit <path>` checks the proposal schema, project fingerprint, and referenced artifact identities, then records the proposal and its remediation plan without validating the current module map.
* {#s-fxy4ba <arch,m-z2mod1} An accepted module map retains a module id and name after changes to its specification, implementation, test, or file membership; retired ids are retained as history and are not reassigned.
* {#s-lkd5w4 <m-z2mod1} Proposal application preflights every selected mechanical move and writes no moved files if any selected move is ambiguous, stale, or cannot be applied without losing source text.
* {#s-p8bdvu <m-z2mod1} Concord prepares evidence and instructions for a calling model to propose semantic module boundaries; Concord has no model access and does not claim static analysis can decide module purpose or cohesion.
* {#s-pz8x64 <arch} A dynamic, unresolved, ambiguous, unsupported-language, or out-of-project relative dependency is reported as unexamined project-dependency evidence with its source path, available line and specifier, and reason; a dependency identified as an external package or runtime built-in is outside the proposed project-module graph and is not reported as an unresolved project dependency.
* {#s-qj4s12 <m-z2mod1} A proposal includes the unresolved test identities and current scanner-produced dependency evidence from its prompt; Concord recomputes both from the current index and rejects mismatched or omitted evidence.
* {#s-rsopgh <m-z2mod1} A module's saved name is stored with its stable module id and is not recalculated or re-requested when the module's artifact membership changes.
* {#s-t1h78p <arch,m-z2mod1} If the current index contains an unclassified legacy test identity, proposal validation refuses the proposal and names the identity and location; it never guesses whether it is a unit or integration test.
* {#s-vj5r0x <arch,m-z2mod1} Module names have one to four non-empty words and are part of the accepted module record; invalid or duplicate module ids and invalid names are reported before the proposal is stored.
* {#s-xc16s7 <arch,m-z2mod1} Accepted module-map schema version 1 stores `schema_version`, `source_fingerprint`, `modules`, `integration_test_ids`, `unexamined_dependencies`, and `retired_modules`; each module record uses the proposal module fields and has its current direct dependencies.
* {#s-yvyzbz <m-z2mod1} Applying a model proposal without the recorded human decision is rejected without changing project files or accepted module state.

*


* {#s-b33d9c <m-cef4cf} When no accepted module map exists, proposal context reports `current_modules` as an empty array; Concord does not infer starter modules from artifact links.


* {#s-c2xp4n <m-cef4cf} After human approval, applying a proposal writes the target module map before unresolved manual remediation is complete so `concord validate-modules` can check the current state.

* {#s-723225 <m-1eac59,m-z2mod1} A model proposal is reviewed with the human and its disposition is recorded through `concord propose-modules --mark`, including a required analysis note and a linked human motive recorded verbatim.

{#s-65g8dz <m-z2mod1} A deferred or declined proposal suppresses only recommendations with the same stable recommendation scope; recommendations with a different scope remain open.
* 
* 
* 
* 
* 






* {#s-u8z26j <arch,m-koxhf0,m-0dl3oy} A mark naming an unknown recommendation id is rejected without changing recorded decisions.

* {#s-4v1kam <arch,m-koxhf0,m-0dl3oy} A mark for a recommendation whose evidence fingerprint is no longer current is rejected without changing recorded decisions.

* {#s-g3z6d7 <arch,m-koxhf0,m-0dl3oy} A mark naming an invalid intent reference is rejected without changing recorded decisions.


* {#s-mifvnh <arch,m-koxhf0,m-0dl3oy} The required `--note` describes the reviewed evidence and conclusion; the referenced motive records the human's decision and rationale in their own words.

* {#s-d149sj <m-0dl3oy} `--mark` accepts only one unambiguous, current, non-superseded motive id from a configured intent directory.
* {#s-m4x8tx <m-z2mod1} Proposal decisions are persisted as one record per recommendation under `.concord/module-proposal-decisions/`.
* {#s-q9m2vx <m-z2mod1} A proposal decision record is written atomically; a failed write does not replace a previous complete record with partial JSON.


* {#s-yz6h5a <m-0dl3oy} An existing decision record without a motive link remains readable.

* {#s-vbfb1e <arch,m-koxhf0} Invalid or unreadable decision records refuse validation with the record path and an explanation; they are never silently discarded or treated as a disposition.


* {#s-vd3cy2 <arch,m-itmyni,m-koxhf0} Git `HEAD` is read only to expire a one-commit deferral; recommendation analysis itself never reads commit history. A deferral cannot satisfy the gate when the current `HEAD` cannot be determined.

* {#s-n6q2v4 <arch} A saved proposal disposition that names a motive is revalidated against the current Concord model; without that model, or when motive lookup fails, the command reports the decision id and problem and leaves all recommendations open.
* {#s-a3m8k5 <arch} A `defer-and-ask-later` decision suppresses its matching recommendation only while its evidence fingerprint and motive remain current and its saved `HEAD` equals the current `HEAD`; a missing or different current `HEAD` leaves the recommendation open.
* {#s-r7p2c9 <arch} Git `HEAD` is read only when a current-fingerprint deferral with a current motive may suppress a recommendation; other proposal dispositions do not invoke Git.
* {#s-b4w9k2 <arch} When a `will-not-act-upon` decision names a superseded motive, proposal state reports the preserved motive text and its superseding motive ids in `vaSupersededIntent`; that decision does not suppress a recommendation as a current disposition.

