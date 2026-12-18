# Command Architecture

Statement ids: complete

{#s-3m8v2c <arch} `--restore-retired <s-id>` is a standalone `remap` operation and cannot be combined with `--assign` or another remapping operation.
* {#s-49a72f <m-1eac59} `validate` invokes module validation only when an accepted module map is materialized, and pending model proposals do not affect its result.
* {#s-rm0017 <m-c4n8zp} The `clean`, `move`, and `remove` command handlers may import the project-cache clearing operation; other canonical commands do not import it.

## Dependencies

* `specs/concord-process.md` defines project settings and command invocation from an adopting project.
* `specs/artifact-model.md` and `specs/artifact-markers.md` define the artifact graph and marker semantics consumed by these commands.
{#s-6o60ol <m-b4h874} The command modules are `scripts/diagnostics.js`, `scripts/query.js`, `scripts/validate.js`, `scripts/remap.js`, `scripts/clean.js`, and `scripts/concord-migrate.js`; each is the sole command handler for its corresponding command.

* {#s-6v1maj <m-x6ducn} Concord release `1.0.0` removes the legacy `spec-map` binary, dispatcher entry, compatibility option adapter and warning shim. After that release, invoking `concord spec-map` is rejected as an unknown command and no compatibility behavior runs.
* {#s-7c1p5m <arch} `remap --restore-retired <s-id>...` accepts one or more statement ids in a single standalone invocation.
* {#s-887d80 <m-1eac59} `validate-modules` owns validation of the active module map and is separate from model-assisted proposal generation and review.
* {#s-8j2nq4 <arch} `remap --restore-retired <s-id>` explicitly restores a retired integrity record for an unchanged statement whose exact prior identity and integrity hash are present in the active specification set.
* {#s-9q3b6x <arch} A multi-id retired-statement recovery validates every requested id before writing; if any id fails validation, no integrity record is changed, and if all qualify, the command writes the integrity ledger once with all requested records restored.
* {#s-9r4b2q <m-xaxdow} Concord release `1.0.0` removes the deprecated `reamp` alias and its npm script; `remap` is the only public command for id remapping.

## Library interfaces

* {#s-9zerrb <m-b4h874} `diagnostics [<spec path>]` owns the whole-project or per-spec relationship report and its informational completeness summary. It accepts no query, migration, remap, cache-control, or gate options.
* {#s-ckdovv <m-b4h874} `validate` is the sole canonical gate. It validates the full project by default; `--allow-file-wide` and `--allow-uncovered-code` relax only their named policies.
* {#s-f1np35 <arch} With no argument
  it reports (24) over the whole tree and exits 0; with a spec path, for
  that spec's motives.
* {#s-f4i8dl <m-b4h874} `--hash`, `--sid`, `--candidates`, `--root`, `--supersession`, `--hashes`, `--cross-suite`, `--probes`, and `--guidance [--for <label>]` belong to `query` with the same arguments.
* {#s-hbugc9 <m-b4h874} `query` also owns interactive-check listing and verdicts (`--interactive`, `--pass`, `--fail`, `--unable`, `--reopen`), worklist generation (`--worklist`), and answer import (`--answers`). These operations are ongoing queries or observations, not project migrations.
* {#s-hd60nn <arch,m-b4h874} `query` accepts no positional spec path; a positional path prints query usage to standard error, writes no project files and exits 2.
* {#s-k4md8p <m-b4h874} The relationship-index API exposes relationship data only and has no dependency on report-rendering functions; report composition imports diagnostic section renderers directly from the report-rendering module.
* {#s-kfjm7a <m-b4h874} `remap` owns id assignment, hash and reference refresh, placeholder assignment, and the explicit `--migrate-implementation-identities` operation.
* {#s-mv1cre <m-b4h874} Each canonical command accepts only options assigned to it here and in its owning specification. A misplaced option prints that command's usage to standard error, changes no project files, and exits 2.
* {#s-otio7w <m-b4h874} `migrate` owns transformations and link migrations, including `--split-parts`, `link-propose`, `link-refine`, and `test-refine`.
* {#s-s01lim <arch,m-b4h874} `diagnostics` accepts no arguments or one spec path; a second positional argument or a query, migration, remap, cache or gate option prints diagnostics usage to standard error, writes no project files and exits 2.
* {#s-t6k1p8 <m-b4h874} `--split-parts` belongs to `migrate`.
* {#s-t7f2gm <m-b4h874} `clean` owns removal of the current project's persistent Concord caches and accepts no arguments.
* {#s-w9v1c5 <m-b4h874} `--assign` belongs to `remap`, and its sole accepted modifier `--migrate-implementation-identities` retains that operation's behavior.

## Invocation timing

* {#s-is13sj <arch,m-t1m1ng} The top-level `concord <subcommand>` invocation measures elapsed time with a monotonic clock from before dispatch until the selected utility returns or fails.
* {#s-cql1ka <arch,m-t1m1ng} Every top-level `concord <subcommand>` invocation writes exactly one elapsed-time report to standard error, including successful commands, usage and other early exits, dispatch failures, and utility failures; calls among internal command functions do not emit additional elapsed-time reports.
* {#s-x7yalr <arch,m-t1m1ng} The elapsed-time report has the form `Concord elapsed [<subcommand>]: <duration>`, where `<duration>` uses hours and minutes only when needed, always includes seconds with millisecond precision, and includes the exact total milliseconds in parentheses.
* {#s-490nm3 <arch,m-t1m1ng} Timing reports do not write to or change standard output, command output formats, or command exit status.
* {#s-xcy77w <arch,m-t1m1ng} A multi-phase command that builds the project model reports each measured phase to standard error as `Concord phase [<subcommand>]: <phase> <duration>` using the elapsed-time duration format; shared-context phases identify configuration/cache setup, source discovery and parsing, relationship indexing, analysis, and validation when those phases run.
* {#s-1wdy1l <arch,m-t1m1ng} Phase timing uses monotonic measurements around existing work and does not reread project files or add work whose cost materially changes command runtime.
