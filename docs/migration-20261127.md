# Migration guide for stable test-unit identities, strict validation and diagnostics

**Relevant since: 2026-11-27.**

Test units now have explicit, stable `#t-xxxxxx` identities at their declaration lines. Code points to one with `@tested-by #t-xxxxxx`; the link no longer depends on a test path or source-line hash. Concord continues to read old `@tested-by <path>#tu-<hash>` links during migration and reports them as legacy links. Test units without an identity are reported in list (40), and the commit gate refuses them.

## Command names and stricter validation

Concord's canonical checker and gate is now `concord validate`. By default it requires all links to be present and current, rejects file-wide code relationships, and requires every implemented code region to link to a specific test unit. `--allow-file-wide` and `--allow-uncovered-code` temporarily relax those respective checks. Validation errors identify repair queues: use `concord migrate link-refine --next` for file-wide relationships and `concord migrate test-refine --next` for implementation regions without specific tests.

`concord spec-map --assign` and `concord spec-map --clear-cache` remain compatibility commands for `reamp` and `clean`. The old `concord spec-map --gate` remains available with its former, narrower refusing set; it is not the new strict gate. Conflict detection is now named `concord find-conflicts`; the old `concord spec-conflicts` command has been removed. Use canonical command names in new build targets, hooks and agent instructions.

### Use `diagnostics` for the project report

Use `concord diagnostics` for the complete relationship and checker report, or add one spec path to report on that spec. Use `concord query` for targeted lookups, `concord validate` for the commit gate, `concord reamp` for id assignment, `concord clean` for cache removal, and `concord migrate` for migrations. The former `concord spec-map` command remains as a deprecated compatibility alias and prints a warning, but it is omitted from normal command help, build scripts, README command tables, and agent workflows. Change a project's `spec-map` report target to invoke `concord diagnostics`; if its target was being used as a commit gate, change it to `concord validate` instead.

Use `concord query` for map lookups and guidance, including `--hash`, `--sid`, `--candidates`, `--root`, `--hashes`, `--probes`, `--cross-suite`, `--interactive` and `--guidance`. The interactive-check actions, worklist generation and answer import also use `query`. A hand check is a behavior a human must observe directly; `Do` tells the person what to try, and `Look for` states the expected visible result. `--pass` records that result, `--fail` records incorrect behavior, `--unable` records that it could not be checked, and `--reopen` returns it to the unchecked worklist. These operations track ongoing verification and are not migrations.

Use `concord migrate --split-parts` for legacy part-list conversion. The link and test refinement queues are now `concord migrate link-refine` and `concord migrate test-refine`; link proposals are available under `concord migrate link-propose`. The former direct `link-propose`, `link-refine` and `test-refine` commands remain compatibility aliases.

```sh
concord validate
concord reamp
concord clean
concord find-conflicts
```

Update the project's pre-commit hook and build target to run `concord validate`. Review and refine broad links with `concord migrate link-refine`; work through uncovered implementation regions with `concord migrate test-refine`. If the project needs a temporary transition, the hook may call `concord validate --allow-file-wide --allow-uncovered-code`, but remove those flags after both refinement queues are empty. The two flags are independent.

Conflict detection now includes specification, motive and guidance claims. Use `concord find-conflicts` and its existing review workflow; the prior command name continues to work.

## Before migrating a project

Explain that migration adds a marker to every parsed test unit and rewrites every resolvable old `path#tu-…` code link. Ask the user whether to upgrade the test identities now. If they defer, leave the project untouched and explain that list (40) will continue to block commits until the identities are migrated. Do not manually manufacture IDs.

## Apply the migration

From the project root, run:

```sh
concord reamp
```

In the Concord source checkout, use `bin/concord reamp`. The command gives each unmarked test unit a fresh project-unique ID, preserves existing valid `#t-` IDs, and rewrites each resolvable `@tested-by <path>#tu-<hash>` link to `@tested-by #t-<id>`. Stale or ambiguous old links remain unchanged and are reported for repair. Test files whose language reading cannot hold an inline comment use a `.concord` insertion diff for the marker.

Review the command's changes. A JavaScript test marker appears on the test declaration line:

```js
/* {#t-abcdef} */ test( "handles a widget", () => {} );
```

Then run `concord diagnostics`. Resolve list (40), legacy location-based tested-by links, malformed or unresolved references, and any behavior mismatches. A code region should point to the specific test unit that verifies it:

```js
// @implements s-aaaaaa@1234567
// @tested-by #t-abcdef
function handlesWidget(){ /* ... */ }
```

Path-only `@tested-by <test-file>` links remain supported for file-wide claims. They are not converted automatically because choosing a specific test requires checking that test's behavior against the code region's implemented statements; use `concord migrate link-refine` for that review. Follow [the previous test-link migration](migration-20261126.md) for its user-approved refinement procedure, updated to use `#t-` IDs.

For a test format without an inline comment position, Concord stores the marker in `<test-file>.concord` as a virtual addition at the test unit's declaration line. The target file remains unchanged.

## Complete migration

Run the full declared test suite and `concord spec-coverage`. Confirm that `concord validate` passes, then update `Concord migrations applied through: YYYY-MM-DD` in the project's root `AGENTS.md` to the current date. The date records that every migration through that date has been reviewed and applied or found inapplicable.
