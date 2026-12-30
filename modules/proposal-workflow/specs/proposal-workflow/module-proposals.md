# Module Proposals

Statement ids: complete

{#s-065855 <m-220f5e} If no modularization worklist has pending or in-progress modules, `--next` retains its proposal-review behavior and returns the next open proposal.
* {#s-12f93c <m-z2mod1} `concord propose-modules --preview <proposal.json>` displays the complete proposed partition, remediation tasks, dependency paths, and proposal completeness without changing files or proposal decisions.
* {#s-18b1c6 <m-220f5e} `concord propose-modules --next [proposal-id]` selects the oldest worklist with pending work when no id is given and requires a proposal id when more than one worklist is eligible.
* {#s-1df490 <m-220f5e} Repeated `--select` calls for the same worklist add selected modules without resetting completed, in-progress, or blocked statuses; `--all` adds every module from the saved proposal snapshot.
* {#s-220379 <m-220f5e} Every worklist response reports selected, pending, in-progress, completed, and blocked module counts and states whether the caller should request another module or choose more modules.
* {#s-317e77 <m-220f5e} `concord propose-modules --complete <proposal-id> <module-id> --note <result>` marks the in-progress module complete, records the result, and directs the agent to request the next module with `concord propose-modules --next`.
* {#s-390343 <m-220f5e} Module worklist initialization reads cycle-resolution plans from the saved proposal record even when source changes have made that proposal stale.
* {#s-3a57ef <m-220f5e} `concord propose-modules --next` returns the current in-progress module again for context recovery, or marks and returns the next pending module when none is in progress; the output includes a focused agent prompt, module ownership, related remediation tasks, dependency context, progress counts, and the command to record completion.
* {#s-3fd4a2 <m-1eac59} A proposal records concrete work to resolve every current shared specification, implementation, or unit-test identity, every cross-module unit-test relationship, and every file that must be split or moved.
* {#s-511430 <m-220f5e} The module worklist stores the full accepted proposal snapshot so later `--select` calls can add previously unselected modules without rebuilding the proposal from a changed source tree.
* {#s-550f5d <m-220f5e} A module prompt includes only the dependency-cycle plans that involve that module, along with the relevant cycle path and edge changes.
* {#s-5cc766 <m-220f5e} `concord propose-modules --block <proposal-id> <module-id> --note <reason>` records a blocked module and lets `--next` continue to another pending selected module.
* {#s-640095 <m-z2mod1} Proposal intake checks the response schema, project fingerprint, referenced artifact identities, and required remediation descriptions without running `concord validate-modules`.
* {#s-6cb8fa <m-220f5e} The work checklist is independent of the proposal's source fingerprint and remains readable while implementation changes make the original proposal stale.
* {#s-70d9ed <m-z2mod1} Applying an accepted proposal performs only unambiguous mechanical moves and gives the fixer precise instructions for required source, test, or specification changes.
* {#s-720784 <m-1eac59} A proposal with incomplete remediation or a cycle without a resolution plan is displayed as incomplete and names the missing work; it is not described as a valid module map.
* {#s-7616ce <m-220f5e} The durable module worklist snapshots the applied proposal's dependency-cycle resolution plans as well as its module records and remediation tasks.
* {#s-76a4aa <m-1eac59} `concord propose-modules --apply` writes the human-approved target module map before unresolved manual remediation is complete, so validation can guide the fixer through each change.
* {#s-78f9e4 <m-220f5e} After a proposal has been approved and applied, `concord propose-modules --select <proposal-id> --all` queues every proposed module for implementation, while repeated `--module <module-id>` options queue only the selected proposed modules.
* {#s-89eb82 <m-z2mod1} A human decision on a proposal is recorded with its analysis note and a motive containing the human's wording; an unaccepted proposal changes no project files or accepted module map.
* {#s-8orqhq <m-g3e2og} A module-scoped prompt identifies the selected module through `scope` and its record in `current_modules`; it does not duplicate that module's record, dependents, or boundary evidence elsewhere in the output.
* {#s-9bc47b <m-z2mod1} `concord propose-modules --submit <proposal.json>` records the proposal and its remediation state without applying module ownership or changing source files.
* {#s-a2d141 <m-z2mod1} Each proposed module has a stable id, human-readable name, purpose, specification ids, implementation ids and files, unit-test ids and files, and direct dependency ids.
* {#s-a4f4b9 <m-220f5e} Selecting modules records a durable work checklist under `.concord/modularization-worklists/` that snapshots the selected module records, their dependencies, and the proposal remediation tasks needed to implement them.
* {#s-af135d <m-1eac59} The model should propose an acyclic dependency graph; for every proposed cycle it retains, the proposal gives the ordered cycle path and a concrete set of dependency changes that breaks that cycle.
* {#s-b6c50a <m-z2mod1} A module proposal identifies its project fingerprint, optional refinement scope, proposed modules, integration tests, unclassified tests, unexamined dependencies, and actionable remediation tasks.
* {#s-b6ebd2 <m-220f5e} The work checklist stores module status and completion notes outside the agent conversation so a new model context can resume by running `concord propose-modules --next`.
* {#s-cb2e28 <m-1eac59} The proposal prompt applies the three modularity principles as module-boundary criteria and asks the model to minimize change impact and expected lifetime safe-change cost.
* {#s-da05f1 <m-220f5e} `concord propose-modules --reopen <proposal-id> <module-id> --note <reason>` returns a blocked or completed module to pending status without erasing its prior status history.
* {#s-kt4e0l <m-g3e2og} `concord propose-modules --prompt` prints its instructions, proposal schema version, stale-map flag, compact context metadata, and `current_modules`; it does not print expanded per-artifact, relationship, dependency, or remediation inventories.
* {#s-mbjt9c <m-g3e2og} The proposal prompt directs the model to retrieve any needed specification, implementation, test, relationship, or dependency evidence with existing Concord commands instead of relying on duplicated inventories in the prompt output.
* {#s-v2k9fj <m-z2mod1,arch} `concord propose-modules --prompt --module <module-id>` asks the model to refine only the named current module and to preserve every other module's id, artifact ownership, files, and dependencies in its complete proposed map; it may assign an initial name only to an unscoped module that has no saved name.

## Worklist records and transitions

* {#s-3jgvyu <arch} Creating the selected-module worklist runs module validation against the accepted map and current project; if the map is invalid, the command reports the findings and leaves any existing worklist unchanged.
* {#s-u3k7p2 <arch} A persisted worklist is usable only when its schema version is 1, its `proposal_id` matches its file id, it contains module and selected-module arrays, and it contains a proposal snapshot; malformed JSON or any invalid required field is reported with the record path and is not replaced by a new worklist.
* {#s-q9m4v6 <arch} If the worklist directory is absent, worklist discovery returns an empty set; if the directory or any record cannot be read, it reports the path and error rather than silently skipping that data.
* {#s-x4m7q2 <arch} Selection of an unknown module id or an empty requested module list exits 2 and leaves any existing worklist unchanged; selecting already-selected modules is idempotent.
* {#s-f6r2m9 <arch} Worklist JSON writes use a temporary sibling and atomic rename; on failure the command reports the write error, removes its temporary file when possible, and leaves the previous complete worklist intact.
* {#s-v8k3p1 <arch} Worklist status transitions permit completion only after both validation stages and only from `in_progress`, permit blocking only from `in_progress`, and permit reopening only from `blocked` or `completed`; a rejected transition changes neither status nor history.
* {#s-z5n2c8 <arch} Stage evidence is accepted only for the selected `in_progress` module and its current stage in order (`concord`, then `behavior`); a rejected stage claim does not change the worklist.

* {#s-v2wl01 <arch} Initial module worklist selection accepts the current schema-version-2 accepted module map and the separate schema-version-1 worklist format; it never rewrites or downgrades the accepted map.
* {#s-v2wl05 <arch} The saved proposal record's `recommendation_id` identifies the requested proposal and its `proposal.modules` records define its intended module composition; the accepted map's `modules` records define the applied composition. A non-null `accepted_proposal_id` in the map must match the requested id and the matching saved proposal composition must match the map. If the map has no applied proposal id, exactly one saved proposal must have normalized module ids, names, purposes, and dependencies matching the accepted map.
* {#s-v2wl06 <arch} If the requested proposal id or saved proposal record is malformed or missing, its module composition does not match the accepted map, or matching saved proposal records make application identity ambiguous, selection exits 2 and does not create or alter a worklist. Requested module ids must all belong to the matched accepted composition.
* {#s-v2wl04 <arch} A new worklist records schema version 1 independently of the accepted module map's schema version 2; its source fingerprint, when present, comes from the saved proposal record rather than an assumed module-map field.

## Proposal application planning

* {#s-8n7r4q <m-91vrad} A specification split proposal is applicable only when every resulting statement group has an explicit, semantically justified destination that was a regular specification file in the pre-split Concord index and belongs to the receiving module root stored in the accepted map or derived by Concord for a first module map.
* {#s-54ecb4 <m-f2d814} Proposal application validates all specification destinations against one pre-move index snapshot before invoking `concord move`; a missing, ambiguous, wrong-module, new-file, catch-all, or generated/hash-named destination refuses the entire split batch without creating files or directories or moving any statement.
* {#s-54ecb5 <m-f2d814} If a receiving module has no suitable pre-existing indexed specification file, proposal application stops and reports that a separate decision is needed to establish an appropriate destination; it does not invent a path or create a destination.

* {#s-c7q4m2 <arch} Before producing automatic split operations, the planner verifies that every requested artifact exists at its indexed source and that each destination is project-relative, unoccupied or an allowed same-directory sibling, and unambiguous for every artifact group.
* {#s-b9v3k6 <arch} The planner does not automatically move a source file when its dependency evidence is dynamic, unresolved, outside the project, or cannot be updated without ambiguity; it returns the affected file and actionable fixer work instead.
* {#s-r2m8w5 <arch} The planner refuses an automatic file move when sidecar annotations or references make the move unsafe to apply mechanically; it reports the source and reason and retains the move as manual remediation.
* {#s-h4p7x1 <arch} If the `concord move` batch fails, proposal application does not activate or write the accepted module map and reports the failed batch for correction and retry.
* {#s-6x5r2m <arch} If the proposal-wide move batch succeeds but rebuilding the project context afterward fails, `concord propose-modules --apply` exits 2, reports that the moves completed and re-indexing failed, leaves the moved files in place, and does not write or activate the accepted module map.
* {#s-3v7j9k <arch} When a proposal command cannot build the project context, it reports the context error and exits 2 before changing proposal records, the accepted module map, or worklists.

## Proposal and module-map persistence

* {#s-n8q4w3 <arch} A submitted proposal record is stored under its stable recommendation id; storing the same id and identical proposal is idempotent, while reuse of that id for different proposal content is rejected as a collision.
* {#s-d2m6v8 <arch} Proposal discovery returns an empty current and stale set when its directory is absent, sorts records by filename, classifies each readable record as current or stale, and reports an unreadable record with its path instead of silently discarding it.
* {#s-2bw62c <arch} If Concord cannot enumerate the proposal directory, it returns the directory path and read error as a proposal-discovery problem and does not treat the directory as empty.
* {#s-w4p9k2 <arch} Proposal and accepted-module-map JSON records are written by temporary-sibling replacement; a failed write reports the error, cleans up the temporary file when possible, and does not leave a partial JSON destination.
* {#s-x7c3m5 <arch} When the proposal workflow reads an accepted module map, it requires schema version 2, a modules array, a retired-modules array, unique module ids and directories, and each module's required name, purpose, dependency array, and safe project-relative directory; malformed or unreadable maps are reported with the map path.
