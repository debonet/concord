# Command Architecture

Statement ids: complete

{#s-3m8v2c <arch} `--restore-retired <s-id>` is a standalone `remap` operation and cannot be combined with `--assign` or another remapping operation.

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
* {#s-f1np35 <arch} With no argument
  it reports (24) over the whole tree and exits 0; with a spec path, for
  that spec's motives.
* {#s-hbugc9 <m-b4h874} `query` also owns interactive-check listing and verdicts (`--interactive`, `--pass`, `--fail`, `--unable`, `--reopen`), worklist generation (`--worklist`), and answer import (`--answers`). These operations are ongoing queries or observations, not project migrations.
* {#s-hd60nn <arch,m-b4h874} `query` accepts no positional spec path; a positional path prints query usage to standard error, writes no project files and exits 2.
* {#s-kfjm7a <m-b4h874} `remap` owns id assignment, hash and reference refresh, placeholder assignment, and the explicit `--migrate-implementation-identities` operation.
* {#s-mv1cre <m-b4h874} Each canonical command accepts only options assigned to it here and in its owning specification. A misplaced option prints that command's usage to standard error, changes no project files, and exits 2.
* {#s-otio7w <m-b4h874} `migrate` owns transformations and link migrations, including `--split-parts`, `link-propose`, `link-refine`, and `test-refine`.
* {#s-s01lim <arch,m-b4h874} `diagnostics` accepts no arguments or one spec path; a second positional argument or a query, migration, remap, cache or gate option prints diagnostics usage to standard error, writes no project files and exits 2.
* {#s-t6k1p8 <m-b4h874} `--split-parts` belongs to `migrate`.
* {#s-t7f2gm <m-b4h874} `clean` owns removal of the current project's persistent Concord caches and accepts no arguments.
* {#s-w9v1c5 <m-b4h874} `--assign` belongs to `remap`, and its sole accepted modifier `--migrate-implementation-identities` retains that operation's behavior.

## Invocation timing

* {#s-xcy77w <arch,m-t1m1ng} A multi-phase command that builds the project model reports each measured phase to standard error as `Concord phase [<subcommand>]: <phase> <duration>` using the elapsed-time duration format; shared-context phases identify configuration/cache setup, source discovery and parsing, relationship indexing, analysis, and validation when those phases run.
* {#s-w3k8vn <m-9f4e1c,m-z7q4c2} `concord validate` accepts `--help`, `--changed <tag-or-file> [<tag-or-file> ...]`, and `--dirty`; none of these options allows a required finding to pass.
* {#s-m3q8zr <m-z7q4c2} `dirty` owns adding explicit tag and file roots to the durable incremental-validation worklist, and accepts one or more tag or project-relative file arguments.
* {#s-p9n2cw <m-z7q4c2} `set` owns replacing or adding one complete tagged payload in a target file; it does not own reference repair or semantic refactoring.
* {#s-b8v5jt <m-z7q4c2} `validate --dirty` is the command that consumes the durable dirty worklist; `validate --changed` remains a one-shot affected-closure check.

* {#s-is13sj <arch,m-t1m1ng} The top-level `concord <subcommand>` invocation measures elapsed time with a monotonic clock from before dispatch until the selected utility returns or fails.
* {#s-cql1ka <arch,m-t1m1ng} Every top-level `concord <subcommand>` invocation writes exactly one elapsed-time report to standard error, including successful commands, usage and other early exits, dispatch failures, and utility failures; calls among internal command functions do not emit additional elapsed-time reports.
* {#s-x7yalr <arch,m-t1m1ng} The elapsed-time report has the form `Concord elapsed [<subcommand>]: <duration>`, where `<duration>` uses hours and minutes only when needed, always includes seconds with millisecond precision, and includes the exact total milliseconds in parentheses.
* {#s-490nm3 <arch,m-t1m1ng} Timing reports do not write to or change standard output, command output formats, or command exit status.

* {#s-bnd002 <arch,m-t1m1ng} When the project model is built in measured phases, its phase report identifies configuration and cache setup, source discovery and parsing, and relationship indexing.
* {#s-bnd076 <arch,m-t1m1ng} Project phase measurements use a monotonic clock around existing work and do not reread project files or add work whose cost materially changes command runtime.
* {#s-bnd077 <arch,m-t1m1ng} Project phase-timing output is written to standard error and does not change standard output, command output formats, or command exit status.


* {#s-1wdy1l <arch,m-t1m1ng} Phase timing uses monotonic measurements around existing work and does not reread project files or add work whose cost materially changes command runtime.
* {#s-n7ivv6 <m-kxc65l} Long-running project commands write a concise progress line to stderr before each measured phase or test suite begins, identifying what is starting and whether full or selected test work is running, then report completion and elapsed duration; progress output does not change stdout, command results, or exit status.

## Dirty artifacts and direct mutation


* {#s-rm0008 <m-q7f9kd} `remove` is a canonical Concord command dispatched by the master `concord` program to a focused removal handler and reuses the project index, relationship records, source-span parser, integrity checks, and transactional file replacement used by Concord's other artifact commands.
* {#s-e1v6q4 <m-7n4k2p} The canonical `modules` command owns module-map administration; `concord modules rename <module-id> <new-name>` is dispatched to its focused handler and updates display names without changing stored roots or artifact ownership.

## Relationships and safety







* {#s-f4i8dl <m-b4h874} `--hash`, `--sid`, `--candidates`, `--root`, `--supersession`, `--hashes`, `--cross-suite`, `--probes`, and `--guidance [--for <label>]` belong to `query` with the same arguments.

* {#s-a4x8c2 <m-7n4k2p} `concord modules rename <module-id> <new-name>` changes only the display name of the named module in the accepted `.concord/module-map.json`; it preserves the module id, directory root, parent, dependencies, ownership, and all artifact files and identities.
* {#s-b7v1p9 <m-7n4k2p} Module rename requires a readable schema-version-2 accepted map and exactly one module whose id matches the well-formed requested `module-<16 lowercase hex>` id; a missing, malformed, or unknown id reports an error and changes nothing.
* {#s-c2r5n8 <m-7n4k2p} A module display name must be a nonempty string of at most 120 characters, with no leading or trailing whitespace and no control characters; a name already used by another accepted module is rejected to keep tree labels unambiguous.
* {#s-d9k3m1 <m-7n4k2p} A successful module rename writes the accepted map by temporary-sibling replacement; any preflight or write failure reports the reason and leaves the prior map and project files unchanged.
