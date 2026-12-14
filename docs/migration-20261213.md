# Migration guide: 2026-12-13 Concord model and command names

Effective date: 2026-12-13

## Release boundary

* {#s-78186e <s-9f3pi6} Concord `0.0.13` removes the old `spec-map` binary and compatibility adapter. Replace project invocations with canonical command names before updating; after the release, `concord spec-map` is rejected as an unknown command and no compatibility behavior runs.

## Replace command invocations

| Former invocation | Canonical invocation |
| --- | --- |
| `concord spec-map [<spec path>]` | `concord diagnostics [<spec path>]` |
| `concord spec-map --validate [flags]` | `concord validate [flags]` |
| `concord spec-map --gate` | `concord validate` |
| `concord spec-map --assign` | `concord remap` |
| `concord spec-map --assign --migrate-implementation-identities` | `concord remap --migrate-implementation-identities` |
| `concord spec-map --clear-cache` | `concord clean` |
| `concord spec-map --split-parts` | `concord migrate --split-parts` |
| `concord spec-map <query options>` | `concord query <same query options>` |
| `concord spec-map --cache-checksum <operation>` | `concord clean`, then the canonical command for `<operation>` |
| `reamp [<arguments>]` | `remap [<arguments>]` |

The former `--cache-checksum` option did not calculate a checksum; it cleared the parse cache before dispatch. Do not replace it with another per-run checksum. Run `concord clean` only when a full cache rebuild is wanted.

## Replace imports and source names

The old command adapter and its option parser are removed, not renamed. Replace imports from the shared mapping libraries using the responsibility-based interfaces documented in `specs/command-architecture.md` and its linked library specifications:

| Responsibility | New library |
| --- | --- |
| Configured source discovery and composed reads | `scripts/project-source-reader.js` |
| Language-aware artifact parsing | `scripts/artifact-parser.js` |
| Shared relationship model | `scripts/relationship-index.js` |
| Findings and scoped map analysis | `scripts/relationship-analysis.js` |
| Statement-finding projection | `scripts/statement-finding-analysis.js` |
| Code-line relationship analysis | `scripts/code-line-relationship-analysis.js` |
| Diagnostic finding-list projection | `scripts/diagnostic-finding-lists.js` |
| Diagnostic sections and report output | `scripts/diagnostic-rendering.js` |
| Gate selection and refusal policy | `scripts/validation-policy.js` |
| ID and reference migration operations | `scripts/artifact-remapping.js` |
| Parsed-source cache | `scripts/parse-cache.js` |
| Artifact migration operations | `scripts/artifact-migrations.js` |

Other former mapping helpers are renamed by their responsibility: query operations use `query-*`, report sections use `diagnostic-report-*`, source-reader providers use `project-source-*`, and observation operations use `observation-*`. Do not add the retired prefix to new libraries or test files.

## Project migration steps

1. Search command scripts, build targets, CI jobs, hooks, package scripts, agent instructions, and documentation for the old command name and replace each active invocation using the table above. Dated migration guides may retain the old forms to explain historical upgrades.
2. Remove direct imports of the command adapter or option parser. Change library imports to the responsibility-based modules above and keep the existing argument, record, and result shapes defined by their specifications.
3. Rename tests whose filenames use the retired prefix to the behavior or module they exercise. Keep their assertions, test identities, implementation identities, and statement identities. Tests with responsibility-based filenames only need their imports updated.
4. Update hook preflight checks, package binary declarations, the master dispatcher, and generated command documentation so they refer only to the canonical command set.
5. Remove the disposable old cache directory (`.git/spec-map/cache` when `.git` is a directory, otherwise `tmp/spec-map/cache`). The new parsed-source cache uses `.git/concord/cache` when `.git` is a directory and `tmp/concord/cache` otherwise; it does not read the old cache. No project data or source is stored in either cache.
6. Run `concord clean`, `concord diagnostics`, `concord validate`, and the project's full test suite. Resolve findings before committing.

## Historical material

Older dated migration guides keep their original command names and file paths where needed to explain the migration that applied at the time. Do not copy those historical forms into active build files, hooks, package configuration, current specifications, or agent instructions.

> **Archive notice:** The marked statements below are preserved verbatim from
> retired specifications to retain their original ids and provenance. They
> describe earlier Concord releases, not the current command or library
> contract. In particular, any statement below that calls `spec-map` a
> compatibility command, gives it a future removal date, names a former
> `scripts/spec-map-*.js` module, or points to a retired `specs/spec-map*.md`
> file is historical only. Concord 0.0.13 removed the command and adapter;
> use the current responsibility-named specifications and this guide's
> migration steps above. The current command contract is in
> [command architecture](../specs/command-architecture.md) and
> [command migration](../specs/command-migration.md).

The following statements preserve the former `0.0.12` compatibility behavior for historical reference; they do not describe the command set in `0.0.13` or later.

The statements retain their original text, roots and ids after their former specification files were retired. Statements that describe a superseded compatibility behavior are historical records; their current migration outcome is specified above.

* {#s-yurmkw <arch} It reads the project's declared spec directories
  (`specs/concord-process.md`, The settings file). Under `--assign` it may
  write spec files, implementation files, test files and the project's
  observations file (`specs/observations.md`); under `--split-parts` it may
  write spec and test files. No other form writes these files. It writes the
  project's record file (`specs/concord-process.md`, The settings file)
  only under `--pass`, `--fail`, `--unable`, `--reopen`, `--answers` and
  `--worklist`, and writes the worklist page only under `--worklist`, at
  the path it is given; it is a command, not a suite, so a project's rule
  that no suite reads the spec directory does not reach it.
* {#s-y9wiwd <arch} When `.git` is a directory, the parsing cache is stored under `.git/spec-map/cache`; otherwise it is stored under `tmp/spec-map/cache`.
* {#s-4kencv <m-sjv9gw} **Clear command.** `concord clean` removes all cached data for the current project, including entries from older checker fingerprints, and leaves all project data outside that cache unchanged; `spec-map --clear-cache` remains its compatibility form.
* {#s-h8i6xs <m-sjv9gw} `--clear-cache` combined with any other argument prints the command's usage line to standard error and exits 2 without clearing the cache.
* {#s-27bqmr <m-gd4p2n,m-crpm38} **Legacy location-based test-unit reference.** `@tested-by <path>#tu-<hash>` names a parsed test call by its former path-and-line-derived id. It remains readable during migration, resolves only when that old identity names exactly one current test unit, and is listed as a legacy reference until `concord remap` replaces it with the unit's `@tested-by #ut-xxxxxx` or `@tested-by #it-xxxxxx` reference; `spec-map --assign` remains a compatibility form.
* {#s-hohzkb <m-gd4p2n,m-crpm38} `spec-map --assign` remains a compatibility form for assigning test identity placeholders.
* {#s-kmh8lt <m-b4h874} The legacy invocation with no arguments or one spec path runs `diagnostics`; the path selects that spec's report.
* {#s-f4i8dl <m-b4h874} `--hash`, `--sid`, `--candidates`, `--root`, `--supersession`, `--hashes`, `--cross-suite`, `--probes`, and `--guidance [--for <label>]` belong to `query` with the same arguments.
* {#s-9vv2qd <m-b4h874} In a legacy verdict invocation, `--note <text>` is an optional argument following `--pass`, `--fail`, `--unable`, or `--reopen` and is forwarded unchanged to `query`; `--note` is not a standalone primary option.
* {#s-vn7cm1 <m-b4h874} In a legacy worklist invocation, `--work <file>` is an optional argument following `--worklist <path>` and is forwarded unchanged to `query`; `--work` is not a standalone primary option.
* {#s-4n1l8p <m-b4h874} `--validate`, `--allow-file-wide`, and `--allow-uncovered-code` belong to `validate`; the old `--gate` form has the retired behavior defined below.
* {#s-w9v1c5 <m-b4h874} `--assign` belongs to `remap`, and its sole accepted modifier `--migrate-implementation-identities` retains that operation's behavior.
* {#s-3d7p0a <m-b4h874} `--clear-cache` belongs to `clean`; `--split-parts` belongs to `migrate`.
* {#s-8e2r6m <m-b4h874} `--help` prints usage for the invoked command; the shim's help describes only its deprecated compatibility forms.
* {#s-6j4v9q <m-b4h874} `--cache-checksum` could accompany a former operation, including diagnostics, query, validate, remap, or migrate; during compatibility it clears the cache once before dispatching that operation.
* {#s-x0wx02 <m-b4h874} `--gate` is retired as a distinct, narrower gate. The deprecated `spec-map --gate` form dispatches to canonical `validate` with its full current policy; projects relying on the narrower refusal set must use `concord validate` and resolve its additional findings.
* {#s-dsiqit <m-b4h874} `--cache-checksum` is retired. The deprecated `spec-map --cache-checksum` form clears the current project's Concord cache once, removes the option, then runs the selected canonical operation; it does not compute or compare file checksums.
* {#s-j8q3vf <m-b4h874} Standard Concord command help omits the deprecated `spec-map` compatibility command.
* {#s-5d4w2n <m-b4h874} Every invocation of the deprecated `spec-map` compatibility command prints exactly one deprecation warning to standard error.
* {#s-15u2mc <m-b4h874} The shim accepts `--migrate-implementation-identities` only with `--assign` and forwards it to `remap`. It rejects additional or conflicting options with usage and exit 2.
* {#s-c8p4kq <m-b4h874} For a valid invocation, the deprecated `spec-map` compatibility command invokes the canonical command selected by its compatibility option and forwards that command's standard output, standard error, and exit status unchanged.
* {#s-y4a1a1 <m-b4h874} The `spec-map` shim and its option translations remain supported through 2027-01-11. A Concord release dated 2027-01-12 or later removes the shim and `bin/spec-map`.
* {#s-1mea9z <m-r7qm94} **Parsed-file cache reuse.** `spec-map` reuses parsed file data between separate invocations when the file's current inputs match those used to create the cache.
* {#s-ky5glg <m-oxym3o} `spec-map` scans Markdown under both `spec_directories` and `intent_directories`; motive markers in either location participate in the same id and root-reference index, so existing motives in spec files remain valid during migration.
* {#s-omlrtx <m-kq3ywd} `spec-map` scans Markdown under `spec_directories`, `intent_directories` and `guidance_directories` and indexes spec (`s`), motive (`m`) and guidance (`g`) markers in one project-wide marker and reference index; existing `g` markers under spec directories remain valid during migration.
* {#d-hdecyv <arch} **Spec map** — the internal checker model that maps marked statements
  to the tests that prove them, and tests to the specs that own them,
  across every test file (Test files, below). `concord diagnostics [<spec path>]`
  prints its project-wide report or one spec's report. Targeted lookup forms
  live under `concord query`, including
  `--hash <id>`, `--sid <id>`, `--candidates <id>`, `--root <id>`,
  `--cross-suite`, `--hashes`, `--probes`, `--interactive`, `--guidance` and
  `--supersession <m-id>`.
  `concord migrate --split-parts` is the canonical split migration;
  `concord remap` assigns IDs; `concord validate` is the gate. The deprecated
  `concord spec-map` command is only a dated compatibility shim. Command
  ownership, option translation, retired options and implementation
  boundaries are defined in `specs/spec-map-programs.md`.
  `concord query --hash <id>`, `--sid <id>` and
  `--candidates <id>` answer one statement id each (Query forms, below),
  `-- --root <id>` lists the conclusions under a root (Statement roots,
  below), `concord query --cross-suite` lists statements linked from more than
  one suite (Derived statements, below), `concord migrate --split-parts` splits each
  statement carrying a part list into derived statements (Splitting part
  lists, below), and `concord remap` gives every
  placeholder an id (Assigning ids, below). `concord query --hashes` prints every
  id's current hash (Query forms, below). `concord validate` decides whether a
  commit may proceed (`specs/concord-process.md`, What stops a commit).
* {#s-tw3l62 <arch,m-qu5x9t,m-154s6w} **Test regions.** Test `@proves` groups use indentation-scoped source regions (`specs/spec-map-line-types.md`, Code references). Group ownership is independent of test declarations and test-framework names. A test file source line is linked to the union of active groups; a new group at the same or lesser indentation replaces the group at that level and closes deeper groups.
* {#s-gg0pvt <m-3l97ra,m-k55xs4} **A quoted ruling requires tests through the lines derived from it.** A ruling of the CEO's quoted verbatim is a motive (`specs/spec-map-line-types.md`, Motives): it is satisfied only when at least one line is derived from it and every line derived from it is satisfied, and one from which no line is derived is reported in (24) and, in a complete spec, fails the run with that spec's path.
* {#s-i63o6a <arch,m-97esna,m-xaxdow} **Assigning ids.** `concord remap` replaces every placeholder of every line type in the specs under the project's declared spec directories with a fresh id of its type, rewriting in place each spec that held one and changing no other character of it beside the root references it stamps (Statement roots, below) and the retyped references it re-aims (`specs/spec-map-line-types.md`, Retyped references); a placeholder written inside a code span or a fenced code block, such as `{#s-?}` or `{#m-?}`, is not a placeholder and stays as written.
* {#s-vjgnay <arch,m-ulzcp5,m-tpuy30} A spec's `p` pointer resolves to a spec file, a heading in a spec, a marked line in the same project, or a declared project-collection target; a pointer to a test or implementation file is reported as an invalid target (`specs/spec-map-line-types.md`, Pointers).
* {#s-4qpk97 <m-5err3p} **No part lists.** A part list is one space, `parts=` and any text after it inside a marker, as in `{#s-xxxxxx parts=terminal,web}`; a marker carrying one is malformed (`specs/spec-map-line-types.md`, Markers of every type), and its (6) entry says that `--split-parts` splits it into derived statements.
* {#s-7llevg <arch} A marker whose letter is none of `s`, `p`, `d`, `m`, `i` and `g` is malformed, and so is a probe flag or `not-yet-implemented` flag on a marker of any type but `s`, and a part list (`specs/spec-map.md`, Derived statements) on a marker of any type, each reported in (6).
* {#s-3klfsj <arch} A guard line is a test link wherever `specs/spec-map-line-types.md` reads one (Retyped references).
* {#s-j8bplx <arch} Except for inserting or replacing test-identity markers and rewriting resolvable legacy `#tu-` references as `specs/spec-map.md`, Assigning ids specifies, it never changes other test-file content or any other `@tested-by` target.
* {#s-3k6zj0 <arch} **Satisfied lines.** A statement is satisfied as Roots and conclusions says; a motive when at least one line is derived from it and every line derived from it is satisfied; an interactive check when its status is `passed` (`specs/spec-map-interactive.md`); a pointer when its every target resolves; a definition when it is valid; and a guidance line when it is well formed.
* {#s-rkbz86 <arch,m-yy30zw} Wherever Concord's specs say a `//` line comment, `describe`, or `test` and `it`, they mean, in a file of another language, that language's directive comment, grouping unit and test unit.
* {#s-licdno <arch} The implementation-region count and module findings in (40) include only groups that qualify under the unit-test cardinality rule in `specs/spec-map-line-types.md`; unrelated groups in the same source file are omitted.
* {#s-4zc32o <m-b4h874} Syntax recognition lives in `scripts/spec-map-parser.js` and the language readers. It turns normalized source and sidecar mappings into typed marker, directive, test-unit, and implementation-region records; parsers do not read process arguments or write project files.
* {#s-vwsyne <m-b4h874} `scripts/spec-map-index.js` combines parsed records into the common relationship model. It owns id and reference resolution, region ownership, test-unit association, and indexed source relationships; it writes no reports and performs no project mutation.
* {#s-6o60ol <m-b4h874} The command modules are `scripts/diagnostics.js`, `scripts/query.js`, `scripts/validate.js`, `scripts/remap.js`, `scripts/clean.js`, and `scripts/concord-migrate.js`; each is the sole command handler for its corresponding command.
* {#s-0i6dss <m-97esna} List (42) reports every otherwise valid file-wide `@implements`, `@tested-by` or `@checks` relationship, naming its source and directive line. `validate` refuses each entry unless `--allow-file-wide` is supplied; `spec-map` only reports it.
* {#s-2ijike <m-5err3p} `spec-map --split-parts` remains a compatibility alias for the canonical form.
  {#s-jduvaq <arch} `spec-map --split-parts` rejects any additional argument by
  mapping nothing, printing its usage line to stderr and exiting 2.

