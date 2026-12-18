# Effective 2026-12-15: built-in modularity guidance and module proposals

Concord initialization now installs the three built-in modularity principles
as guidance under `guidance/concord-defaults/`, rather than adding them as
motives.

## Separate semantic proposals from module validation

Use `concord propose-modules --prompt` to prepare context for a model, then
preview and submit the model's structured proposal with `concord
propose-modules --preview <file>` and `concord propose-modules --submit
<file>`. Review the proposed boundaries and remediation tasks with the human
before applying. After the decision and motive are recorded,
`concord propose-modules --apply <id>` materializes the accepted target map
before manual remediation is complete. Run `concord validate-modules` during
the refactor and when it is complete; it checks the active map independently
of proposal records. `concord validate` gates only that materialized map and
open static modularization recommendations; unaccepted proposals do not make
the project gate fail.

The generated prompt JSON ends with `context.current_modules`; it does not
duplicate per-artifact, relationship, dependency, or remediation inventories.
Retrieve needed details with `concord get`, `concord find`, and supported
`concord query` lookups. Use `concord propose-modules --preview` to recompute
dependency and unresolved-dependency evidence for a returned proposal.

## Process an accepted proposal one module at a time

After applying an acted-upon proposal, select the modules to work on with
`concord propose-modules --select <proposal-id> --module <module-id> [...]`, or
select the complete partition with `--select <proposal-id> --all`. The selected
modules and their remediation tasks are kept in
`.concord/modularization-worklists/`. Run `concord propose-modules --next` to
get a focused fixer prompt for one module. After implementation and checks,
record completion with `--complete <proposal-id> <module-id> --note "..."` and
request the next item. If the context is restarted, `--next` returns the same
in-progress module. Use `--block` to record a blocker and continue to another
selected module. The checklist remains readable while the source tree changes.

A valid module map assigns every current specification, persistent
implementation, and unit-test id to exactly one module. Integration tests
remain unassigned. Module-owned files are disjoint, and module dependencies
have no cycles or unexamined project-local edges. If no accepted map exists,
`concord validate-modules` exits 2 and directs the agent to generate a proposal;
an unconfigured project is not reported as validated.

The older `concord modularize --prompt`, `--preview`, and `--proposal` forms
remain deprecated aliases for the first release after 2026-12-15. Use
`concord propose-modules` for semantic proposals. `concord modularize` remains
the command for static recommendations and their review workflow.

This supersedes the default-motive installation steps in
`migration-20261207.md`. Keep motives already installed by that earlier
migration; do not convert, rewrite, or delete them.

Existing projects do not need to convert or delete anything. Leave any
previously installed modularity motives under `intent/` exactly as they are;
their wording, IDs, and links remain valid historical project input. Running
the updated `concord init` adds the packaged guidance file and does not alter
those motives. New projects receive the guidance file automatically.

After reviewing this migration, record the migration date in the project's
root `AGENTS.md` as described in Concord's update instructions.
