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
