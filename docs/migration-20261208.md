# Visualize modules, proposed changes, and migrate test identities

Effective 2026-12-08. This migration applies to every project that already
uses Concord.

This migration applies to every project that already uses Concord. It adds
the Modules and Suggested changes views described below, and replaces the
ambiguous stable test identity `#t-` with explicit `#ut-` unit-test and
`#it-` integration-test identities. Test identity bodies are retained when
kind is known. A project must have a human classify legacy tests where their
kind cannot be established from durable Concord links; `remap` leaves those
markers and references intact and reports them instead of guessing.

To create the report for the tree and inspect it:

```sh
concord modularize
concord tree --output tmp/concord-tree.html
open tmp/concord-tree.html
```

`concord modularize` returns a structured module-naming worklist. For each
unnamed module, use the listed spec ids to ask the model for a short, descriptive
1-to-4-word name (for example, “Name the module defined by `s-123` and `s-345`”),
review it, and save the accepted name:

```sh
concord modularize --name <module-id> "<short name>"
```

After naming the modules, run `concord modularize --next` to review open
recommendations. Use `concord modularize --count` when a numeric-only count is
needed. Rebuild the tree after naming. If the project has current proposals,
the viewer adds a Suggested changes tab.
Selecting a proposal previews the affected memberships and paired colors;
the preview does not apply the proposal.

Names are stored by sorted specification membership. Implementation file moves
do not prompt for another name; changing which specs define the module creates
a new composition that needs a name. Module rows expand and collapse one at a
time with roll animations that keep the activated row anchored when possible;
reduced-motion preferences disable the animations. Selecting a spec highlights it in its module. Re-selecting the
current spec leaves the view and browser history unchanged. Artifact tags
assigned to modules use rounded colored backgrounds and white text when the
background's RGB sum is below 381, black otherwise.

Selecting a spec from the Modules tab keeps Modules active. Selecting a spec
from Specs keeps Specs active. The preference follows the last direct selection
of either tab, and browser history restores the saved view.

concord clean clears parse caches and keeps the report, names, and review
decisions. Running concord modularize refreshes the report. The tree hides a
report whose graph fingerprint no longer matches and explains how to refresh it.

## Migrate test identities

Current identities use the prefix to state the kind, with no `kind` attribute:

```js
/* {#ut-abc123} */ test( "does one implementation behavior", () => {} );
/* {#it-def456} */ test( "connects modules end to end", () => {} );
```

An `#ut-` test must verify exactly one implementation region, which belongs to
exactly one inferred module. An `#it-` test may verify multiple regions and
modules. Integration tests remain useful evidence, but never satisfy unit-test
coverage. One `@proves` group applies to every parsed test unit whose source
overlaps that group; a group can therefore prove multiple `#ut-` or `#it-`
tests. Do not add or use `#pf-` identities.

Run `concord remap` from the project root. It preserves the six-character id
body for `{#t-xxxxxx kind=unit}` and `{#t-xxxxxx kind=integration}`, changing
them to `#ut-xxxxxx` and `#it-xxxxxx` and updating resolvable `@tested-by`
references. For a legacy `{#t-xxxxxx}` with no kind, it uses only resolving
specific `@tested-by` links: one implementation region in one inferred module
means unit; multiple regions or modules means integration. Test names, paths,
file names and source locations are not evidence. If there are no such links,
any referenced link is unresolved, or module evidence conflicts, `remap`
leaves the legacy identity and its references unchanged. Ask the human to
classify it explicitly; do not infer its kind from behavior or naming alone.
Record that decision on the legacy marker itself, preserving its id body:

```js
/* {#t-abc123 kind=unit} */ test( "one implementation behavior", () => {} );
/* {#t-def456 kind=integration} */ test( "cross-module behavior", () => {} );
```

Then rerun `concord remap`; it converts the prefixes and removes the temporary
`kind` attribute. For a language that stores markers in a `.concord` sidecar,
put the same attributed marker in the insertion diff before the declaration.

After classification, rerun `concord remap` to update the marker and links.
Review the `#ut-` cardinality findings: a unit test must identify exactly one
implementation region in exactly one module. Reclassify an intentional
cross-region test as integration; otherwise split it into focused tests and
link each unit test to its single region. If a region has only integration
links, add or identify a unit test for its module-local behavior.

For test formats that need a `.concord` sidecar, use `#ut-` or `#it-` markers
in the insertion diff immediately before each declaration. Legacy sidecar
markers with `#t-` are read during migration.

Before changing existing code links as part of this migration, ask the user
whether to run `concord migrate link-refine`; follow the user's answer and the
link-refinement procedure.

After classification, run `concord diagnostics`, `concord validate`, and the
project's full test suite. Rebuild the tree to view test-kind labels and module
colors.

## Persist implementation-group identities

This migration applies to existing projects whose `@implements` groups still
have location-derived `#im-` identities. Run it before moving or editing those
groups, because their current compatibility identity is based on the current
path and source range. The program writes that exact current ID beside each
group, preserving it for later moves and edits, and records
`implementation_identity_version: 1` in `concord.json`:

```sh
concord remap --migrate-implementation-identities
```

The command refuses groups with duplicate, malformed, or ambiguous identity
markers and reports the affected locations for repair. It leaves already
persisted IDs unchanged. After migration, `concord remap` assigns and writes
IDs for new `@implements` groups and for explicit `#im-?` placeholders. Keep
each persisted marker with its directive group when moving the group. For a
non-commentable target, the marker belongs as an insertion in its
`.concord` sidecar immediately after the corresponding `@implements` group;
the target file is not edited.

## Proof relationships use test-unit identities

`@proves` remains a source-group directive naming specification statements.
Every `#ut-` or `#it-` test unit whose source overlaps that group inherits its
proof relationships. A group spanning multiple test units therefore appears
on each unit in the graph. The tree and `concord get` / `concord find` use the
stable test-unit tag directly; there is no separate proof-group tag to add or
migrate.


## Use `remap` as the command name

The canonical command for assigning ids and refreshing resolvable references
is now `concord remap`. Update project scripts, instructions, and automation
that invoke `concord reamp` to use `concord remap`. The old command remains a
deprecated compatibility alias and prints a warning; it does not need to be
removed immediately. This rename does not change identity data or require
rerunning prior migrations.
