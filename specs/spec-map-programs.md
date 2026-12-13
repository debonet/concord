# Concord map programs and implementation boundaries

Statement ids: complete

## Purpose

Specify command ownership and implementation boundaries for Concord's
relationship map. Detailed marker, link, report-list, and query semantics
remain in `specs/spec-map.md` and `specs/spec-map-line-types.md`.

## Canonical command ownership

* {#s-9zerrb <m-b4h874@e33f978} `diagnostics [<spec path>]` owns the whole-project or per-spec relationship report and its informational completeness summary. It accepts no query, migration, remap, cache-control, or gate options.
* {#s-ti48q4 <m-b4h874@e33f978} `query` owns targeted lookups: `--hash <id>`, `--sid <id>`, `--candidates <id>`, `--root <id>`, `--supersession <m-id>`, `--hashes`, `--cross-suite`, `--probes`, and `--guidance [--for <label>]`.
* {#s-hbugc9 <m-b4h874@e33f978} `query` also owns interactive-check listing and verdicts (`--interactive`, `--pass`, `--fail`, `--unable`, `--reopen`), worklist generation (`--worklist`), and answer import (`--answers`). These operations are ongoing queries or observations, not project migrations.
* {#s-ckdovv <m-b4h874@e33f978} `validate` is the sole canonical gate. It validates the full project by default; `--allow-file-wide` and `--allow-uncovered-code` relax only their named policies.
* {#s-kfjm7a <m-b4h874@e33f978} `remap` owns id assignment, hash and reference refresh, placeholder assignment, and the explicit `--migrate-implementation-identities` operation.
* {#s-t7f2gm <m-b4h874@e33f978} `clean` owns removal of the current project's persistent Concord caches and accepts no arguments.
* {#s-otio7w <m-b4h874@e33f978} `migrate` owns transformations and link migrations, including `--split-parts`, `link-propose`, `link-refine`, and `test-refine`.
* {#s-mv1cre <m-b4h874@e33f978} Each canonical command accepts only options assigned to it here and in its owning specification. A misplaced option prints that command's usage to standard error, changes no project files, and exits 2.
* {#s-s01lim <arch,m-b4h874@e33f978} `diagnostics` accepts no arguments or one spec path; a second positional argument or a query, migration, remap, cache or gate option prints diagnostics usage to standard error, writes no project files and exits 2.
* {#s-hd60nn <arch,m-b4h874@e33f978} `query` accepts no positional spec path; a positional path prints query usage to standard error, writes no project files and exits 2.

## Legacy option transition

### Option inventory

* {#s-kmh8lt <m-b4h874@e33f978} The legacy invocation with no arguments or one spec path runs `diagnostics`; the path selects that spec's report.
* {#s-f4i8dl <m-b4h874@e33f978} `--hash`, `--sid`, `--candidates`, `--root`, `--supersession`, `--hashes`, `--cross-suite`, `--probes`, and `--guidance [--for <label>]` belong to `query` with the same arguments.
* {#s-9vv2qd <m-b4h874@e33f978} In a legacy verdict invocation, `--note <text>` is an optional argument following `--pass`, `--fail`, `--unable`, or `--reopen` and is forwarded unchanged to `query`; `--note` is not a standalone primary option.
* {#s-vn7cm1 <m-b4h874@e33f978} In a legacy worklist invocation, `--work <file>` is an optional argument following `--worklist <path>` and is forwarded unchanged to `query`; `--work` is not a standalone primary option.
* {#s-4n1l8p <m-b4h874@e33f978} `--validate`, `--allow-file-wide`, and `--allow-uncovered-code` belong to `validate`; the old `--gate` form has the retired behavior defined below.
* {#s-w9v1c5 <m-b4h874@e33f978} `--assign` belongs to `remap`, and its sole accepted modifier `--migrate-implementation-identities` retains that operation's behavior.
* {#s-3d7p0a <m-b4h874@e33f978} `--clear-cache` belongs to `clean`; `--split-parts` belongs to `migrate`.
* {#s-8e2r6m <m-b4h874@e33f978} `--help` prints usage for the invoked command; the shim's help describes only its deprecated compatibility forms.
* {#s-6j4v9q <m-b4h874@e33f978} `--cache-checksum` could accompany a former operation, including diagnostics, query, validate, remap, or migrate; during compatibility it clears the cache once before dispatching that operation.

* {#s-x0wx02 <m-b4h874@e33f978} `--gate` is retired as a distinct, narrower gate. The deprecated `spec-map --gate` form dispatches to canonical `validate` with its full current policy; projects relying on the narrower refusal set must use `concord validate` and resolve its additional findings.
* {#s-dsiqit <m-b4h874@e33f978} `--cache-checksum` is retired. The deprecated `spec-map --cache-checksum` form clears the current project's Concord cache once, removes the option, then runs the selected canonical operation; it does not compute or compare file checksums.
* {#s-j8q3vf <m-b4h874@e33f978} Standard Concord command help omits the deprecated `spec-map` compatibility command.
* {#s-5d4w2n <m-b4h874@e33f978} Every invocation of the deprecated `spec-map` compatibility command prints exactly one deprecation warning to standard error.
* {#s-15u2mc <m-b4h874@e33f978} The shim accepts `--migrate-implementation-identities` only with `--assign` and forwards it to `remap`. It rejects additional or conflicting options with usage and exit 2.
* {#s-y4a1a1 <m-b4h874@e33f978} The `spec-map` shim and its option translations remain supported through 2027-01-11. A Concord release dated 2027-01-12 or later removes the shim and `bin/spec-map`.

## Program and library boundaries

* {#s-c8p4kq <m-b4h874@e33f978} For a valid invocation, the deprecated `spec-map` compatibility command invokes the canonical command selected by its compatibility option and forwards that command's standard output, standard error, and exit status unchanged.
* {#s-6o60ol <m-b4h874@e33f978} The command modules are `scripts/diagnostics.js`, `scripts/query.js`, `scripts/validate.js`, `scripts/remap.js`, `scripts/clean.js`, and `scripts/concord-migrate.js`; each is the sole command handler for its corresponding command.
* {#s-4zc32o <m-b4h874@e33f978} Syntax recognition lives in `scripts/spec-map-parser.js` and the language readers. It turns normalized source and sidecar mappings into typed marker, directive, test-unit, and implementation-region records; parsers do not read process arguments or write project files.
* {#s-vwsyne <m-b4h874@e33f978} `scripts/spec-map-index.js` combines parsed records into the common relationship model. It owns id and reference resolution, region ownership, test-unit association, and indexed source relationships; it writes no reports and performs no project mutation.
* {#s-k4md8p <m-b4h874@e33f978} The relationship-index API exposes relationship data only and has no dependency on report-rendering functions; report composition imports diagnostic section renderers directly from the report-rendering module.
* {#s-5b7d2a <m-b4h874@e33f978} Only the canonical `clean` command imports the project-cache removal operation; other canonical commands do not import it.

## Migration guide discovery
