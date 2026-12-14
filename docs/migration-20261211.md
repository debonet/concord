# Migration guide: 2026-12-11 changes

Effective date: 2026-12-11

> **Historical command state.** This guide records the transition while the
> compatibility shim was still available. The shim was removed in the
> 2026-12-13 release; follow [that migration guide](migration-20261213.md) for
> the current removal boundary and final project checks.

## Stable module names

Concord now stores module names by a stable module id derived from the
lexicographically smallest persistent `#im-` implementation-group identity in
each inferred module. Names no longer depend on which specification statements
the module currently contains. Editing, adding, or removing specs does not
require naming the module again. Adding or removing non-anchor implementation
groups also preserves its name.

There is no manual migration step. Run `concord modularize` once. Concord reads
the previous modularization report and existing `.concord/module-names.json`,
transfers each name when the prior and current module share the same persistent
anchor group, and writes the new versioned names file. Unmatched legacy names
are retained in `legacy_names`; Concord does not guess which new module should
inherit an ambiguous name. Name any current module that remains unnamed using
the worklist instructions.

If a module splits, the part containing its previous anchor keeps its name; a
new part with another anchor needs a name. If modules merge, the resulting
module uses the name belonging to its deterministic anchor. Names belonging to
anchors no longer present in a current module remain stored for historical
reference and are never reassigned automatically.

## Replace the spec-map command

At the time this guide became relevant, Concord had separate commands for
reports, lookups, validation, id assignment, cache removal, and migrations.
`concord spec-map` was then a deprecated shim with a planned removal date.
Concord 0.0.13 removed it; current projects must use the canonical commands.

| Former form | Current form |
| --- | --- |
| `concord spec-map [<spec path>]` | `concord diagnostics [<spec path>]` |
| `concord spec-map --validate [flags]` | `concord validate [flags]` |
| `concord spec-map --gate` | `concord validate` |
| `--allow-file-wide` / `--allow-uncovered-code` | `concord validate` with the same policy flag |
| `concord spec-map --assign` | `concord remap` |
| `concord spec-map --assign --migrate-implementation-identities` | `concord remap --migrate-implementation-identities` |
| `concord spec-map --clear-cache` | `concord clean` |
| `concord spec-map --split-parts` | `concord migrate --split-parts` |
| `--hash`, `--sid`, `--candidates`, `--root`, `--supersession` | `concord query` with the same option and argument |
| `--hashes`, `--cross-suite`, `--probes`, `--guidance [--for <label>]` | `concord query` with the same option and argument |
| `--interactive`, `--pass`, `--fail`, `--unable`, `--reopen`, `--note`, `--worklist`, `--work`, `--answers` | `concord query` with the same option and argument |
| `--help` | `concord <command> --help` |
| `--cache-checksum` followed or preceded by an operation's arguments | `concord clean`, then run that operation with its canonical command |

The old `--gate` refusal set was narrower than the current commit gate. Its
compatibility form now runs full `validate`, so it can report additional
findings. Resolve those findings rather than preserving a hook that used the
weaker set. The checksum option is retired: Concord's normal cache check uses
file size and modification time. `clean` before a command forces cached parses
to be rebuilt without reading and checksumming every file on every run.

Migration steps:

1. Search build scripts, hooks, CI jobs, shell scripts, docs, and agent files
   for `spec-map`, `--gate`, and `--cache-checksum`. Replace each active caller.
2. Replace every old command in the project's build scripts, pre-commit hook,
   CI jobs, shell scripts, README, and agent instructions using the table.
3. If a script used `--cache-checksum`, add `concord clean` before its canonical
   command only when a deliberate full cache rebuild is needed.
4. Run `concord diagnostics`, then `concord validate`; fix any findings newly
   exposed by the stronger gate.
5. Search the project again for `spec-map`, `--gate`, and `--cache-checksum`. The
   only remaining matches should be historical notes or an intentional
   compatibility test.
6. Run the project's full test suite and normal commit gate.
