# Concord command ownership

Statement ids: complete

## Purpose

Define the public command surface and the module interfaces that connect commands to Concord's shared artifact model.

## Canonical command ownership

* {#s-9zerrb <m-b4h874} `diagnostics [<spec path>]` owns the whole-project or per-spec relationship report and its informational completeness summary. It accepts no query, migration, remap, cache-control, or gate options.
* {#s-f4i8dl <m-b4h874} `--hash`, `--sid`, `--candidates`, `--root`, `--supersession`, `--hashes`, `--cross-suite`, `--probes`, and `--guidance [--for <label>]` belong to `query` with the same arguments.
* {#s-hbugc9 <m-b4h874} `query` also owns interactive-check listing and verdicts (`--interactive`, `--pass`, `--fail`, `--unable`, `--reopen`), worklist generation (`--worklist`), and answer import (`--answers`). These operations are ongoing queries or observations, not project migrations.
* {#s-ckdovv <m-b4h874} `validate` is the sole canonical gate. It validates the full project by default; `--allow-file-wide` and `--allow-uncovered-code` relax only their named policies.
* {#s-kfjm7a <m-b4h874} `remap` owns id assignment, hash and reference refresh, placeholder assignment, and the explicit `--migrate-implementation-identities` operation.
* {#s-8j2nq4 <arch} `remap --restore-retired <s-id>` explicitly restores a retired integrity record for an unchanged statement whose exact prior identity and integrity hash are present in the active specification set.
* {#s-3m8v2c <arch} `--restore-retired <s-id>` is a standalone `remap` operation and cannot be combined with `--assign` or another remapping operation.
* {#s-7c1p5m <arch} `remap --restore-retired <s-id>...` accepts one or more statement ids in a single standalone invocation.
* {#s-9q3b6x <arch} A multi-id retired-statement recovery validates every requested id before writing; if any id fails validation, no integrity record is changed, and if all qualify, the command writes the integrity ledger once with all requested records restored.
* {#s-t7f2gm <m-b4h874} `clean` owns removal of the current project's persistent Concord caches and accepts no arguments.
* {#s-otio7w <m-b4h874} `migrate` owns transformations and link migrations, including `--split-parts`, `link-propose`, `link-refine`, and `test-refine`.
* {#s-w9v1c5 <m-b4h874} `--assign` belongs to `remap`, and its sole accepted modifier `--migrate-implementation-identities` retains that operation's behavior.
* {#s-t6k1p8 <m-b4h874} `--split-parts` belongs to `migrate`.
* {#s-mv1cre <m-b4h874} Each canonical command accepts only options assigned to it here and in its owning specification. A misplaced option prints that command's usage to standard error, changes no project files, and exits 2.
* {#s-s01lim <arch,m-b4h874} `diagnostics` accepts no arguments or one spec path; a second positional argument or a query, migration, remap, cache or gate option prints diagnostics usage to standard error, writes no project files and exits 2.
* {#s-f1np35 <arch} With no argument
  it reports (24) over the whole tree and exits 0; with a spec path, for
  that spec's motives.
* {#s-hd60nn <arch,m-b4h874} `query` accepts no positional spec path; a positional path prints query usage to standard error, writes no project files and exits 2.
* {#s-6o60ol <m-b4h874} The command modules are `scripts/diagnostics.js`, `scripts/query.js`, `scripts/validate.js`, `scripts/remap.js`, `scripts/clean.js`, and `scripts/concord-migrate.js`; each is the sole command handler for its corresponding command.

## Removed command transition

* {#s-9f3pi6 <m-x6ducn} Concord release `0.0.13` removes the legacy `spec-map` binary, dispatcher entry, compatibility option adapter and warning shim. After that release, invoking `concord spec-map` is rejected as an unknown command and no compatibility behavior runs.
* {#s-k8m2qv <m-xaxdow} Concord release `0.0.13` removes the deprecated `reamp` alias and its npm script; `remap` is the only public command for id remapping.

## Library interfaces

* {#p-3mqhr4 >specs/project-source-reading.md} Configured artifact discovery, source access and composed reader methods.
* {#p-qfz1q7 >specs/artifact-parsing.md} Language-aware parsing of source records into typed artifact records.
* {#p-8n43ci >specs/relationship-index.md} Aggregation of parsed artifact records into the shared relationship model.
* {#p-5v8c1q >specs/project-relationship-context.md} Construction of the configured project reader and relationship context.
* {#p-jx7m2w >specs/relationship-analysis.md} Analysis and project or per-spec map composition.
* {#p-vw2bzs >specs/diagnostic-rendering.md} Rendering diagnostic sections and reports.
* {#p-2r7h1q >specs/validation-policy.md} Gate policy and refusal selection.
* {#p-4m8y3x >specs/artifact-remapping.md} ID and reference migration operations used by `remap`.
* {#p-j5c8rx >specs/specification-record-recovery.md,specs/specification-integrity-writer.md} Retired-record recovery and atomic integrity-ledger writes used by `remap`.
* {#p-u8n9gq >specs/parse-cache.md} Parsed-source cache reuse, invalidation and clearing.
* {#p-6h2w5e >specs/artifact-migrations.md} Project artifact transformations supplied to `migrate`.
* {#p-baf7d2 >specs/tag-retrieval.md} Indexed tag content and source-location lookups used by `get` and `find`.
* {#p-91c4ad >specs/query-id-problems.md,specs/query-observation.md,specs/query-state-transitions.md,specs/query-check-target-hashes.md,specs/worklist-page-rendering.md} Focused query error, observation, verdict, check-hash and worklist rendering capabilities.

* {#s-k4md8p <m-b4h874} The relationship-index API exposes relationship data only and has no dependency on report-rendering functions; report composition imports diagnostic section renderers directly from the report-rendering module.
* {#s-5b7d2a <m-b4h874} Only the canonical `clean` command imports the project-cache removal operation; other canonical commands do not import it.

## Dependencies

* `specs/concord-process.md` defines project settings and command invocation from an adopting project.
* `specs/artifact-model.md` and `specs/artifact-markers.md` define the artifact graph and marker semantics consumed by these commands.
