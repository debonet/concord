# Migration guide for stable test-unit identities, strict validation and diagnostics

**Relevant since: 2026-11-27.**

> **Command-option transition.** This guide predates the completed `spec-map`
> command split. For the full option inventory and current replacements for
> `--gate` and `--cache-checksum`, follow
> [the 2026-12-11 migration](migration-20261211.md). Its `validate` command is
> the current full gate; do not preserve the former narrow `--gate` policy.

> **Superseded for test identities by [the 2026-12-08 migration](migration-20261208.md).** This guide records the earlier transition from location-derived `#tu-` identities to stable `#t-` identities. Do not create new `#t-` identities. If a project already completed that transition, do not repeat identity assignment or previously completed link refinement: keep the existing ID bodies and follow the 2026-12-08 guide to classify and retype them as `#ut-` or `#it-`. If the earlier transition was not done, skip directly to the 2026-12-08 migration; it covers the current migration path from `#tu-` and `#t-` identities.

At the time this guide became relevant, test units received explicit, stable `#t-xxxxxx` identities at their declaration lines, and code pointed to them with `@tested-by #t-xxxxxx`. That historical format no longer identifies whether a test is a unit or integration test. Current projects use `#ut-` and `#it-`; the current format, validation rules and migration steps are defined in the 2026-12-08 guide.

## Command names and stricter validation

Concord's canonical checker and gate is now `concord validate`. By default it requires all links to be present and current, rejects file-wide code relationships, and requires every implemented code region to link to a specific test unit. `--allow-file-wide` and `--allow-uncovered-code` temporarily relax those respective checks. Validation errors identify repair queues: use `concord migrate link-refine --next` for file-wide relationships and `concord migrate test-refine --next` for implementation regions without specific tests.

`concord spec-map --gate` is a temporary compatibility form for `concord validate`; it now runs the full current gate and may report findings that the former narrower refusal set allowed. The `spec-map` shim is removed in a release dated 2027-01-12 or later. Conflict detection is now named `concord find-conflicts`; the old `concord spec-conflicts` command has been removed. Use canonical command names in new build targets, hooks and agent instructions.

### Use `diagnostics` for the project report

Use `concord diagnostics` for the complete relationship and checker report, or add one spec path to report on that spec. Use `concord query` for targeted lookups, `concord validate` for the commit gate, `concord remap` for id assignment, `concord clean` for cache removal, and `concord migrate` for migrations. The former `concord spec-map` command remains as a deprecated compatibility shim and prints a warning, but it is omitted from normal command help, build scripts, README command tables, and agent workflows. Change a project's `spec-map` report target to invoke `concord diagnostics`; if its target was being used as a commit gate, change it to `concord validate` instead.

Use `concord query` for map lookups and guidance, including `--hash`, `--sid`, `--candidates`, `--root`, `--hashes`, `--probes`, `--cross-suite`, `--interactive` and `--guidance`. The interactive-check actions, worklist generation and answer import also use `query`. A hand check is a behavior a human must observe directly; `Do` tells the person what to try, and `Look for` states the expected visible result. `--pass` records that result, `--fail` records incorrect behavior, `--unable` records that it could not be checked, and `--reopen` returns it to the unchecked worklist. These operations track ongoing verification and are not migrations.

Use `concord migrate --split-parts` for legacy part-list conversion. The link and test refinement queues are now `concord migrate link-refine` and `concord migrate test-refine`; link proposals are available under `concord migrate link-propose`. The former direct `link-propose`, `link-refine` and `test-refine` commands remain compatibility aliases.

```sh
concord validate
concord remap
concord clean
concord find-conflicts
```

Update the project's pre-commit hook and build target to run `concord validate`. Review and refine broad links with `concord migrate link-refine`; work through uncovered implementation regions with `concord migrate test-refine`. If the project needs a temporary transition, the hook may call `concord validate --allow-file-wide --allow-uncovered-code`, but remove those flags after both refinement queues are empty. The two flags are independent.

Conflict detection now includes specification, motive and guidance claims. Use `concord find-conflicts` and its existing review workflow; the prior command name continues to work.

## Test identity migration status

The identity and code-link steps in this dated guide are historical and must
not be run again. Use `docs/migration-20261208.md` for the current procedure.
It preserves existing six-character identity bodies, recognizes explicit
legacy `kind=unit|integration` classifications, and asks a human to classify
ambiguous legacy tests. Existing, already-reviewed `@tested-by` relationships
do not need to be reviewed again merely because their identity prefix changes;
`concord remap` updates resolvable references after classification.

## Complete migration

Run the full declared test suite and `concord spec-coverage`. Confirm that `concord validate` passes, then update `Concord migrations applied through: YYYY-MM-DD` in the project's root `AGENTS.md` to the current date. The date records that every migration through that date has been reviewed and applied or found inapplicable.
