# Legacy command migration

Statement ids: complete

## Purpose

Define how adopting projects replace retired Concord command invocations before upgrading.

## Migration behavior

* {#s-3f32d1 <m-9f4e1c} Projects migrating to the complete validation gate remove `--allow-file-wide` and `--allow-uncovered-code` from scripts and hooks; the updated `concord validate` rejects those flags with usage and exit status 2.
* {#s-742401 <m-9f4e1c} Before a project can pass the complete validation gate, it accepts a directory-root module proposal as its module map and establishes a complete, current runtime-coverage measurement with no coverage findings.
* {#s-a15876 <m-9f4e1c} A `not-yet-implemented` statement remains parseable and reportable, but it is a blocking validation finding until it has implementation and unit-test evidence.
* {#s-1z7c8n <m-x6ducn} Before updating to release `1.0.0`, an adopting project that invokes the legacy command replaces each invocation with the canonical command specified in `docs/migration-20261213.md`; no project is required to adopt or retain the compatibility adapter.
* {#s-ug1vm8 <m-x6ducn} The migration maps former report invocations to `diagnostics`, former gate invocations to `validate`, former id-assignment invocations to `remap`, former cache-clearing invocations to `clean`, former split-part invocations to `migrate`, and former lookup or hand-check invocations to `query`.
* {#s-0s28zu <m-x6ducn} A former invocation that used `--cache-checksum` is migrated by running `concord clean` before the corresponding canonical command; the replacement does not calculate or compare file checksums.
* {#s-v8t3kd <m-xaxdow} Before updating to release `1.0.0`, an adopting project replaces each `reamp` invocation with `remap`; `reamp` is not retained as a compatibility alias.
* {#s-p6x2qm <arch} Before updating to release `1.0.0`, an adopting project removes the disposable legacy cache directory `.git/spec-map/cache` when `.git` is a directory, or `tmp/spec-map/cache` otherwise; the new Concord cache uses its current `concord` path and does not read the old cache.


## Static modularization retirement

{#s-gl6mlh <m-cef4cf} Release 2.0 removes the static inferred-module command, its recommendation queue, and its compatibility aliases; the only module proposal command is `concord propose-modules`, and `concord modularize` is an unknown command.
{#s-r4m9tx <m-cef4cf} The modularization retirement migration tells projects to remove `.concord/module-names.json`, `.concord/modularization-report.json`, and static recommendation records under `.concord/modularization-decisions/`; it preserves `.concord/module-map.json`, `.concord/modularization-proposals/`, `.concord/module-proposal-decisions/`, and `.concord/modularization-worklists/`.
{#s-pavaf1 <m-cef4cf} Existing projects replace legacy module-inventory or recommendation invocations with the model-assisted `concord propose-modules` workflow when they need to change module boundaries; no static-analysis replacement command is provided.

