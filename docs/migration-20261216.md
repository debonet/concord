# Migration 2026-12-16: define modules by directories

This migration replaces per-tag ownership lists and content-derived module-map freshness with exclusive module directories. A module is represented by one project-relative directory root. Every file beneath that root belongs to that module; roots must not overlap or nest. Concord derives `#s-`, `#im-`, and `#ut-` membership from source paths and validates that their relationships stay within one root. Integration tests may remain outside module roots.

## Migrate an existing module map

1. Read `specs/model-assisted-modularization.md`, `specs/module-proposals.md`, and `specs/module-validation.md`.
2. Run `concord propose-modules --prompt`. Treat schema-version-1 module ids, names, purposes, and artifact assignments as continuity hints only. Propose one durable directory root for each module, preserving ids and names.
3. Run `concord propose-modules --preview <proposal.json>`, correct every reported issue, then submit with `concord propose-modules --submit <proposal.json>`.
4. Review the proposal's directory roots and all file-relocation and split tasks. After the human accepts the module boundaries, record the decision through `concord propose-modules --mark` with its motive, then apply it with `concord propose-modules --apply`.
5. Applying a proposal moves every declared tagged span in one `concord move` batch. Then move each whole file to its module root and split every mixed-module file, including specifications, source, unit tests, and helpers. Repair imports and test setup. Do not start the selected-module worklist until this directory layout is complete.
6. Run `concord validate-modules`, the full test suite, and `concord validate`. Continue the selected-module worklist until each selected module passes both Concord and behavior validation.

Do not edit `.concord/module-map.json` manually. The accepted proposal writes the schema-version-2 map. The map stores module ids, names, purposes, directory roots, and dependencies; changes to tags, links, or line positions inside unchanged roots do not make it stale.

## Retire static modularization

This release removes the static inferred-module command and its recommendation queue. Older migration guides describe that historical workflow. Do not run their `concord modularize` steps: those instructions are superseded by this section. Use `concord propose-modules` for model-assisted module proposals and `concord validate-modules` to check an accepted directory-root map.

Remove obsolete local state: `.concord/module-names.json`, `.concord/modularization-report.json`, and `.concord/modularization-decisions/`. Preserve `.concord/module-map.json`, `.concord/modularization-proposals/`, `.concord/module-proposal-decisions/`, and `.concord/modularization-worklists/`.
