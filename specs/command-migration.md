# Legacy command migration

Statement ids: complete

## Purpose

Define how adopting projects replace retired Concord command invocations before upgrading.

## Migration behavior

* {#s-25pysf <m-x6ducn} Before updating to release `0.0.13`, an adopting project that invokes the legacy command replaces each invocation with the canonical command specified in `docs/migration-20261213.md`; no project is required to adopt or retain the compatibility adapter.
* {#s-ug1vm8 <m-x6ducn} The migration maps former report invocations to `diagnostics`, former gate invocations to `validate`, former id-assignment invocations to `remap`, former cache-clearing invocations to `clean`, former split-part invocations to `migrate`, and former lookup or hand-check invocations to `query`.
* {#s-0s28zu <m-x6ducn} A former invocation that used `--cache-checksum` is migrated by running `concord clean` before the corresponding canonical command; the replacement does not calculate or compare file checksums.
* {#s-p6v4nx <m-xaxdow} Before updating to release `0.0.13`, an adopting project replaces each `reamp` invocation with `remap`; `reamp` is not retained as a compatibility alias.
* {#s-r7n3kc <arch} Before updating to release `0.0.13`, an adopting project removes the disposable legacy cache directory `.git/spec-map/cache` when `.git` is a directory, or `tmp/spec-map/cache` otherwise; the new Concord cache uses its current `concord` path and does not read the old cache.
