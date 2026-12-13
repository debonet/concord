# Migration guide: 2026-12-12

Effective date: 2026-12-12

## Keep specification and test files within one module

Concord requires each specification file and unit-test file to contain
statements or proof groups from at most one inferred module. A test file that
mixes module-assigned unit tests with integration tests is split so its unit
tests stay with their module and its integration tests form an unassigned
group. An integration-only file may prove statements from multiple modules;
it is not assigned to a module and needs no split for that reason. Unassigned
specification statements do not by themselves make a file multi-module. Code
files have one module assignment because their implementation groups share
file ownership. A module can contain many files.

Mixed specification and test files appear as `specification-file-split` and
`test-file-split` recommendations. Each recommendation names the source file,
its module groups, and the specification or test-unit identities in each group.
The recommendation enters the normal `concord modularize --next` review queue
and blocks `concord validate` until it has a current disposition.

Migration steps:

1. Run `concord modularize` and review each file-split recommendation with
   `concord modularize --next`.
2. For a specification file, move each module's statements to a separate spec
   file. Preserve every statement verbatim, its id and roots, and the Markdown
   heading ancestry that gives it context. Update inclusion and file references
   where needed; do not rewrite a statement to make it fit another module.
3. For a test file, move complete unit tests and their `@proves` groups into
   module-specific test files. Keep integration tests in a separate
   integration-only file or the recommendation's unassigned group. Preserve
   test behavior, stable `#ut-` and `#it-` identities, and proof relationships.
   If a unit test proves statements in multiple modules, redesign its proof
   contract explicitly; Concord does not split test bodies or identities
   automatically. Integration tests may retain their cross-module proofs.
4. Rerun `concord modularize`; name any newly inferred modules, then record each
   reviewed recommendation with the matching `--mark` disposition and human
   intent as described in `specs/modularization.md`.
5. Run `concord remap`, the full test suite, and `concord validate`. Resolve all
   file-purity recommendations before considering the migration complete.
6. Update the project's `Concord migrations applied through` date only after
   the applicable file splits and checks are complete.

No command moves or edits source files for this migration. File moves require
the agent to preserve the original content and relationships.

## Remove hashes from specification links

Effective date: 2026-12-12

Specification statements are immutable. When an obligation changes, remove the
old statement and write a replacement with a new unique `#s-` id. Do not edit
the old statement in place, and do not change an existing statement id merely
to remove a link hash.

Concord now treats a specification relationship's `s-` id as its complete
identity. New links must omit the content hash. Until 2027-03-11, existing
`s-xxxxxx@hhhhhhh` links remain readable; run `concord remap` to remove their
suffixes while preserving all statement, implementation-group, and test-unit
ids. Review the remap diff and confirm it changed only the `s`-link suffixes.

Starting with the Concord release dated 2027-03-12, hash-qualified `s` links
are malformed and hash-based stale-link diagnostics for `s` references are
removed. A bare link whose statement was deleted remains dangling; inspect the
old obligation and retarget the link to the appropriate replacement or remove
it. Concord never redirects it automatically. Hash behavior for links to other
artifact types is unchanged.

The hash-free link requirements in `specs/specification-links.md` supersede
older examples in migration guides that show stamped `s` references. They
also apply to `s` targets in observation markers; `i` target stamps retain
their separate interactive-check meaning. Those guides remain historical
descriptions of earlier migrations and do not require projects to repeat
completed migration work.

Migration steps:

1. Read `specs/specification-immutability.md` and
   `specs/specification-links.md`.
2. Run `concord remap`; inspect the source changes and
   `.concord/specification-hashes.json`. The remap removes legacy hashes from
   every `s` target, including target lists in observation markers, while
   preserving observation ids, target ids, and stamps on `i` targets. The
   integrity file stores hashes for active and retired statement ids. Existing
   statement, implementation-group, and test-unit ids remain unchanged. New
   statement ids are authored directly and receive their first integrity hash
   during remap; no temporary `#s-?` id is needed.
3. Run `concord diagnostics`, then resolve any dangling ids by inspecting the
   deleted obligation and explicitly retargeting or removing each relationship.
4. Run the full test suite and `concord validate`.
5. Record this migration as applied only after the commands complete.
