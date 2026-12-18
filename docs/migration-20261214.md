# Migration guide for required module names

**Effective date: 2026-12-14**

`concord tree` now refuses to write an HTML page if any currently inferred
module has no saved name, or has a name outside the required one-to-four-word
form. This prevents producing a tree with temporary module IDs where stable,
human-readable module names should appear. If generation is refused, an
existing output file is left unchanged.

Before generating the tree, run:

```sh
concord modularize
```

For each unnamed module in the worklist, use its listed specification
statements to choose a concise one-to-four-word name, then save it:

```sh
concord modularize --name <module-id> "<name>"
```

Module names are persisted in `.concord/module-names.json` by the module's
stable anchor-derived ID. They remain attached to that ID as the graph changes;
a newly inferred module with a new ID must be named before the tree can be
generated. After naming all current modules, run `concord tree` again.

Update the project's `Concord migrations applied through` date after applying
this migration and completing its required checks.

## Move legacy motive-hash stripping to `migrate`

Older Concord builds exposed the one-time motive-reference cleanup as
`concord remap --strip-motive-hashes`. Current builds expose it as:

```sh
concord migrate strip-motive-hashes
```

Run this once when a project still has hash-stamped motive references. The
program preserves motive text and identities, verifies the specification
integrity baseline, and reports the number of changed files and references. It
is safe to rerun during the transition. `concord remap` no longer accepts the
hash-stripping option; use it for normal identity and integrity bookkeeping.

## Model-assisted module proposals

Concord can prepare a focused module-analysis prompt and validate a returned
module map. Existing inferred module assignments and saved names remain the
active view until a proposal is reviewed, accepted, and applied; this migration
does not require a project-wide refactor.

From the project root, generate the prompt and evidence:

```sh
concord modularize --prompt
```

Give that prompt and its artifact inventory to the model. The model should use
`concord get` for additional source context, preserve continuing module ids
and names, return the specified JSON proposal, and make no project edits.
Validate and review the returned proposal with:

```sh
concord modularize --proposal ./path/to/proposal.json
concord modularize --next
```

Review the proposal and evidence with the human. Record the disposition and
human intent through the existing `concord modularize --mark` workflow. Only
after an `acted-upon` decision should the agent run:

```sh
concord modularize --apply <recommendation-id>
```

When the proposal's current files are already module-pure, `--apply` writes
the accepted module map. If a file split remains, it prints the exact
artifact-to-path plan and leaves the map unchanged. Have a fixer complete the
split while preserving statement, implementation, and test identities, then
generate and review a fresh proposal because the source fingerprint changed.
Do not edit `.concord/module-map.json` or proposal state manually. Deferred or
declined proposals do not hide other recommendations. See
`specs/model-assisted-modularization.md` for the complete contract.

Update the project's `Concord migrations applied through` date after applying
this migration and completing its required checks.
