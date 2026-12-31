<div align="center">
  <h1>Concord</h1>
  <h2>Eliminate AI slop by keeping specifications, tests, and code in concord.</h2>
  <p><strong>Preserve human intent · Verify what was built · Find what was never specified</strong></p>
  <p><em>Keep a growing project coherent beyond any model's context window.</em></p>
</div>

Concord makes the relationship between what people ask for, what tests verify, and what code implements explicit and checkable. The project's durable memory lives in its specifications and proof links—not in a model's conversation history.

<p align="center"><img src="docs/concord-purpose-pillars.svg" alt="Four colored cards: Preservation, Verification, Comprehensiveness, and Consistency, each describing how Concord keeps human intent, evidence, code coverage, and changes aligned."></p>

## Built for big projects

A model's context window is temporary. A project's specifications, tests, links, and commit gate are durable. Concord gives each new agent a way to recover the important decisions, see what evidence supports them, and continue without rebuilding the project from a chat transcript.

That is how a project can grow beyond a convincing demo: keep the intent, proof, and implementation connected as teams, packages, and codebases grow.

### Bringing Concord to an existing project

Retroactively adopting Concord is recommended. The conversion can take substantial work: a mature codebase may contain conflicting specifications, inconsistent behavior, and gaps in test coverage. Treat that effort as the cost of paying down the project's existing technical debt. As the contract, tests, and code are reconciled, the project gains a reliable foundation for future changes.

Record a motive only when a durable human source establishes the intent; do not infer motives from existing code or tests. When an architect documents a requirement without human-source support, root it in `<arch`; Concord surfaces it for the human to ratify or overrule. See [the agent guidance for motive handling during retroactive adoption](guidance/concord-process.md#retroactive-adoption-motives).

Projects adopted before November 23, 2026 should read the [migration guide for earlier Concord projects](docs/migration-20261123.md). It explains the new source-region links and `.concord` diff sidecars; existing directive-list sidecars continue to work.

## The Concord model

Concord maintains strict relationships between specs, tests, and code. These relationships allow for modularization and compartmentalization of the information coding agents need to have in context to work within the codebase.

Regardless of the impetus for a change—a new feature, a bug, or something else—the model can find the relevant starting point and follow the links to all the information required to keep the system fully specified, internally consistent, and fully tested.

<p align="center"><img src="docs/concord-link-model.svg" alt="Concord relationship graph: specification statements derive from human intent; code points to specifications and tests; tests point to specifications."></p>

Specifications stand alone. Test units and code regions point to the specification statements they support; each code region also points to the specific test unit that verifies it. Older links to a whole test file remain readable during migration.

<table>
  <thead>
    <tr><th>Artifact</th><th>Points to</th><th>Purpose</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Specification</strong></td><td>Nothing outside the spec set</td><td>Defines the contract without depending on today's file layout.</td></tr>
    <tr><td><strong>Test unit</strong></td><td>Specification statements</td><td>A parsed test call names the statements it proves or guards.</td></tr>
    <tr><td><strong>Code region</strong></td><td>Specification statements and test units</td><td>Names what it implements and the specific test call that verifies it.</td></tr>
  </tbody>
</table>

The checker can follow these links when code is moved or rewritten because the specification does not name source or test files. Unit tests use stable `{#ut-xxxxxx}` identities and integration tests use stable `{#it-xxxxxx}` identities on their declaration lines. A code region names its verifying unit with `@tested-by #ut-xxxxxx`; integration links provide additional evidence but never satisfy unit-test coverage. IDs stay the same when tests are renamed, moved, or edited. Older `@tested-by <path>#tu-<hash>` links remain readable until `concord remap` migrates them; path-only `@tested-by <path>` links also remain readable and are reported as legacy links.

### Source-region links

`@implements`, `@tested-by`, and `@checks` groups can label code regions; `@proves` and `@guards` groups label test regions. A group applies below its marker; groups at deeper indentation add links to their enclosing groups, while a new group at the same or lesser indentation replaces that level. An initial contiguous group of code relationship directives at the top of a file remains file-wide for compatibility. A blank line or intervening comment ends that header group, so later groups can scope regions, including the first function in the file. Concord uses these source ranges without relying on test-framework names or `describe` structure, and the context pack and graph browser can show the linked snippets instead of entire files.

For an artifact without inline Concord comments, its `<artifact-path>.concord` sidecar can contain an insertion-only unified diff with virtual directive lines at the relevant positions. A legacy sidecar containing a plain directive list is treated as a synthetic diff at the top of the file.

### Unit and integration tests

Concord distinguishes unit tests, which verify one implementation region in
one module, from integration tests, which may span implementation regions and
modules. Their prefixes encode the kind:

```js
/* {#ut-abc123} */ test( "rejects an invalid option", () => {} );
/* {#it-def456} */ test( "starts the installed package", () => {} );
```

A unit test links to exactly one implementation region, which belongs to one
module. An integration test may link to several regions and modules; it does
not close unit-test coverage gaps. Concord applies each `@proves` group to
every test unit whose source overlaps it, so one group can prove multiple
`#ut-` or `#it-` tests. Do not create proof identities such as `#pf-`.
Legacy `#t-` markers are migrated when their kind is established by an old
`kind=unit|integration` attribute or unambiguous `@tested-by` links. Otherwise
they remain readable and must be classified by a human; `remap` does not
guess from a test name, path, or location. To record a human classification,
add `kind=unit` or `kind=integration` to the legacy marker, then run
`concord remap`; it preserves the id body while replacing `#t-` with `#ut-` or `#it-`.
See the dated migration guide.

`@proves` links stay on test source groups. Each test unit whose source overlaps
such a group inherits the statements it names, so one group can prove the same
statements for several `#ut-` and `#it-` units. Concord links the graph and viewer directly
through those stable test-unit identities; proof groups have no separate tag.

## Start using Concord

From the project root inside your coding harness, run `concord init` and follow the setup instructions it prints. This is Concord's first setup step.

Having Concord installed does not mean a project is initialized. A project needs its own root `concord.json` and baseline integration. If an agent is only asked to check a project and the configuration is missing, it should explain this state, give `concord init` as the next command, and ask before running setup. The missing-settings error remains a failure, not a passing gate.

If `concord` is not installed yet, install it globally and then rerun `concord init`:

```sh
npm install --global @debonet/concord
```

`concord init` creates missing baseline setup: `concord.json`, the validation and coverage build commands, and the Concord adoption line in the root `AGENTS.md`. It detects configured languages from the project files, preserves existing settings and commands, installs packaged default guidance under `guidance/concord-defaults/`, and leaves all existing project motives under `intent/` untouched. It adds a Bash coverage declaration when it finds Bash test scripts and implementation files. It then attempts to install the pre-commit gate. If the gate finds existing specification or coverage issues, init reports them and leaves the hook uninstalled; fix the issues and rerun `concord init`.

### Optional agent skill

For an agent tool that supports project-local skills, copy the packaged `skills/concord/SKILL.md` into that tool's project-local skill directory. Its description activates it only when the project's root `AGENTS.md` declares Concord adoption. The skill routes to the existing instructions and commands; it does not replace the portable `AGENTS.md` workflow. Agents without skill support need no extra setup.

New projects keep human intent in `intent/`, specification statements in `specs/`, and agent guidance in `guidance/`. The `intent_directories` and `guidance_directories` settings name where those files live. Existing motive and guidance markers in spec directories remain readable while a project migrates; see the [intent and guidance directory migration](docs/migration-20261125.md).

For an existing project whose `AGENTS.md` still uses the former ConcordSTC adoption or opt-out line, `concord init` updates that standalone marker while preserving the rest of the file. See the [dated adoption-line migration](docs/migration-20261115.md).

### Updating an existing installation

Before updating Concord in a project, read the project's `Concord migrations applied through: YYYY-MM-DD` line in its root `AGENTS.md`. Read and apply every dated migration guide newer than that date, in chronological order, when its conditions apply. If the line is absent, review all dated guides and apply every applicable migration. Update the line to the current date only after the migration work and each guide's required checks are complete. The date means that all migrations dated through that day have been reviewed and applied or determined not to apply.

| Relevant since | Migration guide |
| --- | --- |
| 2026-10-29 | [Reverse links](docs/migration-20261029.md) |
| 2026-10-30 | [Observations](docs/migration-20261030.md) |
| 2026-10-31 | [Dangling-pointer gate](docs/migration-20261031.md) |
| 2026-11-02 | [Settings, pending statements, and package specs](docs/migration-20261102.md) |
| 2026-11-04 | [Derived statements](docs/migration-20261104.md) |
| 2026-11-09 | [Sidecar files](docs/migration-20261109.md) |
| 2026-11-11 | [Spec-conflict candidates](docs/migration-20261111.md) |
| 2026-11-14 | [npm package](docs/migration-20261114.md) |
| 2026-11-15 | [Adoption line](docs/migration-20261115.md) |
| 2026-11-16 | [Language readers](docs/migration-20261116.md) |
| 2026-11-17 | [Bash coverage](docs/migration-20261117.md) |
| 2026-11-23 | [Projects adopted before the region-link and diff-sidecar model](docs/migration-20261123.md) |
| 2026-11-24 | [Parallel link refinement](docs/migration-20261124.md) |
| 2026-11-25 | [Separate intent and guidance files](docs/migration-20261125.md) |
| 2026-11-26 | [Specific test-unit links](docs/migration-20261126.md) |
| 2026-11-27 | [Historical `#t-` test identities; superseded for identities by the 2026-12-08 guide](docs/migration-20261127.md) |
| 2026-12-01 | [Failed test runs do not produce completed coverage measurements](docs/migration-20261201.md) |
| 2026-12-02 | [Remove specifications derived from superseded motives](docs/migration-20261202.md) |
| 2026-12-03 | [Review existing motives and specification statements](docs/migration-20261203.md) |
| 2026-12-07 | [Concord default motives for modularity](docs/migration-20261207.md) |
| 2026-12-08 | [Visualize modules, proposed changes, and migrate test identities](docs/migration-20261208.md) |
| 2026-12-11 | [Stable module names and the former command compatibility period](docs/migration-20261211.md) |
| 2026-12-12 | [Keep each specification and test file within one module; remove hashes from specification links](docs/migration-20261212.md) |
| 2026-12-13 | [Remove the former spec-map command and rename the shared model libraries](docs/migration-20261213.md) |
| 2026-12-14 | [Require saved module names and migrate legacy motive hashes](docs/migration-20261214.md) |
| 2026-12-15 | [Install default modularity guidance and separate proposal from validation](docs/migration-20261215.md) |
| 2026-12-16 | [Define modules by exclusive directories](docs/migration-20261216.md) |
| 2026-12-20 | [Make validate the complete project gate](docs/migration-20261220.md) |
| 2026-12-23 | [Use readable semantic module directory names](docs/migration-20261223.md) |
| 2026-12-25 | [Register project boundaries and optionally use Git subprojects for modules](docs/migration-20261225.md) |
| 2026-12-26 | [Use versioned coverage and global Concord for child validation](docs/migration-20261226.md) |
| 2026-12-28 | [Reuse successful check evidence and run affected work by default](docs/migration-20261228.md) |

## Instructions for agents

> **AGENT PROCEDURE · MACHINE-ORIENTED**
>
> 1. Read the project's root `AGENTS.md` and run `concord agents-sync` at the start of the session.
> 2. For behavior changes, update the owning specification first. The architect records the contract and returns a fixer plan.
> 3. The coordinator first settles cross-module contracts, then assigns independent module architects and fixers with disjoint file ownership. Module architects change specs only; fixers write tests first, confirm intended red, implement, confirm focused green, update Concord links, and report exact evidence.
> 4. Track every agent, module, owned path, dependency, focused test command, status, and exact result in `.concord/work-batches/<batch-id>.md`. Follow the [architectural work batch workflow](modules/concord-core/architectural-work-batches.txt): reconcile module specs, run `concord remap` and scoped specification checks, then integrate fixers and run regular `bin/concord validate`. This workflow does not run the full project suite or `concord validate --full`; those remain available for deliberate audits outside this workflow.
> 5. Install the version-controlled pre-commit hook. It runs the configured gate so unresolved mapping errors stop a commit.
> 6. During a migration that offers link refinement, explain its scope and ask the user whether to run it; follow that guide's yes/no steps. Use `concord migrate link-refine` and the generated `link-refiner` agent. The coordinator chooses a fanout, starts one agent per shard, and gives each a unique `index/fanout`. Each agent reviews only its shard and follows the command's file-boundary checkpoint instructions.

> Use the adopting project's declared commands and read its `AGENTS.md` for the full workflow. Normative requirements live in [specifications](specs/) and [agent roles](roles/).

### Commands for agents

Run commands from the adopting project root:

| Command | What it does |
| --- | --- |
| `concord init` | Creates missing project setup and attempts to install the commit gate. |
| `concord migrate` | Updates a former adoption or opt-out marker in the root `AGENTS.md`. |
| `concord agents-sync` | Generates the supported agent-tool files from Concord roles. |
| `concord validate` | Reuses a current passing checkpoint or checks the changed closure while preserving the complete gate; `Gate: pass` means every required check has current passing evidence. |
| `concord validate --full` | Rebuilds and runs the full project gate, bypassing saved evidence. |
| `concord validate --changed <tag-or-file> [...]` | Validates the indexed relationship neighborhood of changed artifacts and runs project-wide invariants; it reuses the parsed-source cache and reports when it had to rebuild the index. Use `concord validate --full` to force the complete gate. |
| `concord validate --dirty` | Validates the affected closure of queued dirty tags/files and clears the durable worklist only after success. Uncertain or stale relationships expand to full validation. |
| `concord dirty <tag-or-file> [...]` | Marks one or more tags or project-relative files as changed for the next `concord validate --dirty`. Use this after editing source or tests directly. |
| `concord set <tag> <file> <string>` | Replaces one tag's parsed payload or adds a new tagged payload, preserving the supplied bytes. It queues the changed tag and file automatically. |
| `concord move <tag> [<tag> ...] <destination-file> [...]` | Moves one or more parsed tags and their exact associated source spans in a batch. A destination ends each group; all paths and spans are checked before writing. Sidecar-backed tags are refused safely. |
| `concord remove <tag> [<tag> ...]` | Removes one or more parsed tags only after every outside reference is detached; references among tags in the same removal batch are allowed. The batch is atomic and queues changed tags/files. |
| `concord validate-modules` | Checks module invariants. With no accepted map it checks one implicit whole-project module and recommends semantic modularization; `concord validate` does the same as part of the full gate. |
| `concord propose-modules --prompt [--module <id>]` | Prints a compact model prompt ending with the current module list; use `concord get`, `find`, and `query` to retrieve other evidence. |
| `concord propose-modules --preview <proposal.json>` | Displays a proposed partition, cycle-resolution plans, and remediation tasks without checking current module validity. |
| `concord propose-modules --submit <proposal.json>` | Stores a proposal and its remediation state for human review without changing current module ownership. |
| `concord propose-modules --select <proposal-id> --module <module-id> [...]` | Adds chosen modules from an applied proposal to the durable fixer worklist. |
| `concord propose-modules --select <proposal-id> --all` | Adds every module from the applied proposal to the durable fixer worklist. |
| `concord propose-modules --next [proposal-id]` | Resumes the in-progress module or returns the next selected module; with no active worklist, returns the next proposal for human review. |
| `concord propose-modules --stage <proposal-id> <module-id> <concord|behavior> --note "..."` | Records the current required validation stage in order; module completion is refused until both stages are recorded. |
| `concord propose-modules --complete <proposal-id> <module-id> --note "..."` | Records completed module work and directs the agent back to `--next`. |
| `concord propose-modules --block <proposal-id> <module-id> --note "..."` | Records a blocker and lets the queue continue to another selected module. |
| `concord propose-modules --reopen <proposal-id> <module-id> --note "..."` | Reopens blocked or completed module work while retaining its status history. |
| `concord propose-modules --mark <id> <disposition> --note "..." --intent <m-id>` | Records the reviewed proposal disposition, analysis, and linked human motive. |
| `concord propose-modules --apply <id>` | Applies an explicitly accepted proposal by moving all declared artifact tags in one atomic `concord move` batch, then activates the accepted map. |
| `concord remap` | Records hashes for new specification ids, retires deleted ids, strips legacy specification-link hashes, and handles legacy semantic-id assignments and retyped references. |
| `concord remap --restore-retired <s-id>...` | Restores exact unchanged retired specification statements; it only reactivates matching integrity records and never edits specifications or retargets links. |
| `concord clean` | Clears the current project's persistent Concord cache. |
| `concord diagnostics` | Produces the project-wide relationship and checker report; add one spec path for a report on that spec. |
| `concord query <option>` | Looks up IDs, roots, test candidates, probes, cross-suite links, guidance, motive supersession chains, and interactive-check status. Also records interactive-check results and creates/imports their worklist. |
| `concord get <tag> [<tag> ...]` | Prints the full content covered by each tag, including a code or test region when the tag identifies one. Accepts ids with or without `#`. |
| `concord find <tag> [<tag> ...]` | Prints the project-relative file and inclusive line range for each tag. Accepts ids with or without `#`. |
| `concord migrate` | Converts legacy project markers. Use its subcommands for part splitting, link proposals, and link/test refinement. |
| `concord spec-coverage` | Checks test execution coverage against linked statements and exits nonzero while any coverage finding remains. |
| `concord test` | Reuses a successful unchanged test checkpoint or runs only affected tests after the baseline; the first run and broad-impact changes run the full declared suite. |
| `concord test --full` | Deliberately runs all declared test suites. |
| `concord spec-coverage` | Reuses complete passing coverage or measures affected tests after the baseline; the first run and broad-impact changes run the full measurement. |
| `concord spec-coverage --full` | Deliberately runs all declared suites and rebuilds the complete coverage measurement. |
| `concord test --changed <tag-or-file>...` | Adds explicit change roots to the automatic affected-test calculation. |
| `concord spec-coverage --changed <tag-or-file>...` | Adds explicit change roots to coverage invalidation and updates the complete coverage view. |
| `concord review-content` | Counts statement-granularity and motive self-containment reviews waiting for an agent. |
| `concord review-content --nextreview` | Hands one statement or motive to a content-reviewer agent with review criteria and loop instructions. |
| `concord review-content --mark <id> <verdict> --note "..."` | Records the reviewer's finding; reviewers do not edit source files or review records. |
| `concord context --for <role> --intent "<description>" --budget <tokens>` | Finds related recorded motives from new intent text, then builds a role-specific context pack with details and pointers within the budget. |
| `concord tree [--output <path>]` | Writes a self-contained, searchable HTML browser for the project's Concord graph, modules, and current proposed changes to `tmp/concord-tree.html` or the selected path. |
| `concord migrate link-propose ...` | Suggests likely implementation or test links for migration review. |
| `concord migrate link-refine --count [--shard <index>/<fanout>]` | Counts file-wide code links and invalid `@tested-by` links awaiting review. |
| `concord migrate link-refine --next [--shard <index>/<fanout>]` | Gives the generated agent its next link candidate and says when the source file is complete. |
| `concord migrate test-refine --count [--shard <index>/<fanout>]` | Counts implementation regions that lack a unit-test link. |
| `concord migrate test-refine --next [--shard <index>/<fanout>]` | Gives the generated agent one region, its specification, relevant test units, and the test checklist. |
| `concord migrate --split-parts` | Converts legacy multi-part statements into separate derived statements. |

Long-running commands write progress to stderr before measured phases and test suites begin, then report suite results and elapsed durations as work completes. Standard output remains available for command data and machine-readable reports.

Validation treats missing implementation or test evidence, incomplete specs,
placeholder identities, invalid module ownership, and incomplete or stale
runtime coverage as gate failures. There are no options that turn those
findings into a passing result. Fix any reported findings and run
`concord spec-coverage` to create a current complete runtime measurement before
`concord validate`.

`Gate: pass` establishes the checks Concord can verify mechanically and any
required human checks recorded in the project. Links and runtime execution do
not prove that a test's assertions correctly interpret its specification;
`validate` reports that semantic limit separately.

For an incremental check, supply one or more stable Concord tags and/or
project-relative file paths, for example:

```sh
concord validate --changed '#s-abc123' src/parser.js test/parser.test.js
```

The first run builds a relationship snapshot and reports a full-validation
fallback; until that baseline exists, tag deltas are reported as unavailable.
Later runs use the same size, modification-time, and sidecar
fast-check as Concord's parsed-source cache, report changed and deleted tags
plus the affected relationship neighborhood, and evaluate project-wide
invariants against the complete updated index. If the snapshot or any
unrequested input is stale, Concord rebuilds the index and reports the reason.
This mode does not edit source relationships. `concord validate` remains the
complete logical gate; `concord validate --full` bypasses saved evidence.

## Index construction, freshness, and queries

Project-model commands use the shared parsed-source index. On each run,
Concord enumerates configured directories and checks file metadata, settings,
sidecars, and parser fingerprints for freshness. It reads and parses only new
or changed source files; unchanged source text and parsed records come from the
persistent cache. It then rebuilds cross-file relationships and project-wide
aggregates from the complete set of current per-file records, which also drops
records for files that have been deleted. The project-wide checks query that
current model rather than opening unchanged source files themselves.

`diagnostics`, `validate`, `query`, `tree`, `review-content`,
`migrate link-refine`, `migrate test-refine`, `validate-modules`, and
`migrate link-propose` build or refresh this model and then query its indexed
records. `get` and `find` use a separate persistent tag-location index; they
check file and directory metadata and refresh only changed or newly discovered
entries. `spec-coverage` uses the shared model for relationship attribution,
but a fresh coverage measurement must read and execute the source and test
inputs needed to collect current runtime evidence. A full run and `--report`
exit nonzero if any uncovered, covered-but-unspecified, review-file, or
unmeasured-execution finding remains; focused `--sid` and `--file` queries keep
their own result statuses.

`concord clean` clears both persistent indexes and the parsed-source cache.
The next command rebuilds the required index from current project files. To
compare a cached result with a full rebuild, save the command output, run
`concord clean`, run the same command again, then compare output and exit status.
Directory enumeration and metadata checks still run on each invocation so
Concord can detect additions, removals, and renames without reading unchanged
file contents.

For example, after a warm diagnostics run, this forces a full rebuild before
the next diagnostics report:

```sh
concord clean
concord diagnostics
```

### Tracking and checking changed work

Concord-controlled mutations (`set`, `move`, and `remove`) add their affected
tags and files to a durable dirty worklist after the source transaction
succeeds. For code or test edits made by an editor or agent, mark the changed
file explicitly, then check the affected closure:

```sh
concord dirty src/renderer.js test/renderer.test.js
concord validate --dirty
```

You can queue a tag instead of a file when the edited artifact is known:

```sh
concord dirty '#m-abc123' '#s-def456'
concord validate --dirty
```

Dirty validation follows both the prior and current relationship index, checks
the affected specifications, implementation regions and tests, and still runs
project-wide identity, dangling-reference and module invariants. It retains
the worklist after a failed or incomplete check. If the index or relationship
closure is uncertain, it expands the affected set or runs the full gate.
`concord validate --full` explicitly bypasses successful checkpoints.

`concord set` takes one shell argument for the complete payload. Quote it when
the text contains spaces or shell metacharacters. Existing specs and motives
are immutable: `set` only accepts byte-identical content for an existing
`#s-` or `#m-` tag. To replace an immutable statement, add the new identity,
retarget its dependants, then remove the old identity.

```sh
concord set '#s-new123' spec/rendering.md '{#s-new123 <m-abc123} The renderer emits one accessible heading.'
```

The payload must contain the requested identity exactly once and parse as that
artifact kind. `set` refuses cross-file moves, invalid paths and ambiguous
spans without changing source files. See [the set contract](specs/concord-set.md)
and [incremental validation](specs/incremental-validation.md).

### Moving tagged content with `concord move`

Each group contains one or more tags followed by a destination path; that
destination ends the group. A later tag starts the next group:

```sh
concord move #s-123 #p-456 spec/part.md #im-345 #im-789 src/part.js
```

Concord resolves tags and spans through its parsed index, preserves the
selected payload bytes and identities, and validates the whole batch before
writing. A missing tag, ambiguous or overlapping span, invalid path, same-file
move, or sidecar-backed tag leaves the entire batch unchanged. Successful
moves create missing destination directories and report old and new locations.
They do not rewrite links, imports, or behavior; the caller handles that work
separately. See the [complete move contract](specs/concord-move.md).

### Removing tagged content with `concord remove`

```sh
concord remove '#s-old123' '#im-abcdef12' '#ut-test12'
```

Concord refuses the entire batch if any surviving tag or source file still
references a requested tag. Detach or retarget those relationships first;
then include mutually dependent artifacts together when removing them. This
supports replacing an immutable specification statement: retarget its code
and tests to the replacement, then remove the old statement. Concord preserves
unrelated file content, validates every span and reference before writing, and
invalidates only the affected parsed-file entries after success. See the
[complete remove contract](specs/concord-remove.md).

### Implementation header separator

At the top of an implementation file, the first contiguous group of
`@implements`, `@tested-by`, and `@checks` directives is file-wide. To make a
following group source-region scoped, put a standalone comment containing
`@------` before it. The separator is an ordinary non-directive comment: it
ends header recognition and does not create a link or an implementation
identity.

```js
// @------
// @implements s-abc123
// #im-abcdef12
foo();

// @implements s-def456
// #im-cdef0123
bar();
```

Each `#im-` marker remains attached to its preceding `@implements` group. The
first group above owns the `foo` region up to the next group; the second owns
the `bar` region. For a file without a comment syntax, use the same exact line
as an addition in an insertion-only implementation sidecar:

```diff
--- a/site/CNAME
+++ b/site/CNAME
@@ -0,0 +1,4 @@
+@------
+@implements s-kscpcg
+@tested-by #ut-3zb1da
+#im-05494108
```

The sidecar separator exists only in Concord's virtual view and maps to no
target line. Test-target sidecars reject it; legacy directive-list sidecars
keep their former file-wide interpretation. See the
[sidecar overlay contract](specs/sidecar-overlay.md).

```sh
concord get '#s-abc123'
concord find m-abc123
concord get s-abc123 m-def456 im-010203
```

`find` prints locations as `<path>:L<start>-L<end>`. An unknown or ambiguous
tag produces a diagnostic and a nonzero exit status.

### Modularization v2: model proposals and directory validation

Concord keeps semantic module proposals separate from module validation.
`concord propose-modules --prompt` prepares compact context for a model to
propose semantic module names, ownership, dependencies, and concrete
remediation tasks. Concord derives each new directory root from its semantic
name; the model does not invent a path. A new module chooses one parent from
`module_parent_directories` in `concord.json`, defaulting to `modules/` when
the setting is absent. Different modules can use different configured parents;
existing accepted roots stay authoritative when the setting changes. Slug
collisions receive stable, readable numeric suffixes. For example, a project
can configure `"module_parent_directories": ["packages", "modules", "themes", "plugins"]`;
each entry must be a safe project-relative path to an existing directory.
Module ids, display names, and directory roots are separate: after acceptance,
a display-name change does not rename the root, and a root move requires an
explicit migration.

A module may also contain a private child module at
`<parent-root>/modules/<child-slug>`. The proposal records the child’s
`parent_module_id`; only that direct parent may depend on the private child.
Sibling, unrelated, and higher-level modules cannot access it. Module ownership
follows the deepest root, so the parent’s file set excludes every nested child.
The Modules tab shows children indented beneath their parent.

Rename a module's display name with `concord modules rename <module-id> <new-name>`.
The command keeps the durable id, directory root, hierarchy, dependencies, and
artifacts unchanged; changing a directory root still requires an explicit
migration.

Review the structured proposal with `--preview`, store it
with `--submit`, and discuss it with the human using `--next`. Record the
human's verbatim decision as a motive before using `--mark`. An accepted
proposal is applied with `--apply`; Concord moves declared tagged spans in one
atomic `concord move` batch before activating the accepted directory map.

For a specification split, every statement group must name an existing,
indexed Markdown specification file beneath its receiving module root and
include a short reason that the file fits the statements. Use the stored root
for an existing module; for a first module map, use the root Concord derives
from the proposal's selected parent and semantic name. An existing indexed destination beneath
that derived root authorizes the root and does not cause Concord to add a
collision suffix.
The destination must already exist in the index before the split starts;
proposals cannot create files or directories or use generic catch-all or
generated/hash-named files. If no suitable file exists, leave the split
incomplete and request a separate decision to establish an appropriate
destination. Concord checks every destination against the same pre-move index
and refuses the entire batch if any entry is invalid. An accepted batch uses
`concord move` to preserve the statement payload and existing destination
content. Saved specification-split proposals created before this destination
contract must be regenerated with `concord propose-modules --prompt` because
they lack the required per-group destination rationale and preflight evidence.

A module is a directory of files. All module-owned specifications, code, unit
tests, and helpers live beneath its exclusive root; roots cannot overlap or
nest. Module ownership is derived from paths. Integration tests may remain
outside roots and do not satisfy unit-test coverage. After applying a proposal,
complete whole-file moves and file splits, repair imports and test setup, then
run scoped module and Concord checks. The coordinator runs regular
`bin/concord validate` after integration; this workflow does not run the full
project suite or `concord validate --full`.

Modules are useful even when they serve only one project. A well-drawn module
is a focused, replaceable unit: agents can usually understand and verify a
change using that module's specifications, code, tests, and declared
dependencies, without loading unrelated parts of the project. Changes to a
public contract or cross-module behavior can still require checking affected
neighbors and consumers; the boundary narrows routine work rather than making
those relationships disappear.

Use `concord propose-modules --select <proposal-id> --module <module-id> [...]`
or `--select <proposal-id> --all` to create the durable fixer checklist.
`--next` returns the current module's targeted behavior work. Fixers run
focused tests only; they do not run project-wide validation, coverage, or the
full test suite for each module. Record passing targeted tests with
`--stage <proposal-id> <module-id> behavior --note <evidence>`, then use
`--complete` to finish that module item. After every selected module and fixer
item in the user-request batch is complete, the coordinator integrates the
work and runs regular `bin/concord validate`. The sequential module checklist
persists in `.concord/modularization-worklists/`; the separate architectural
batch checklist is coordinator-owned at `.concord/work-batches/<batch-id>.md`.
After context loss, match running checklist entries against live agents and
reassign only after the former agent is confirmed stopped.
The accepted module map uses schema version 2; each worklist keeps its separate
schema version 1. Selection verifies the saved proposal record against the
accepted module composition before creating or extending a checklist.

Projects with accepted hash-named module roots should run
`concord migrate module-directories` to review the path and dependent-reference
rewrites, then `concord migrate module-directories --apply`. This dated
migration applies to every adopting project; it preserves module ids and
artifact identities. Read [migration 2026-12-23](docs/migration-20261223.md).

#### Git subprojects as module storage

A Git subproject is an optional repository boundary for a module, not what
makes the module a module. Consider it when another project could use the
component and keeping it in its own repository and version lifecycle would be
useful. If it only needs to be a clean replacement boundary or a focused area
for agents in this project, keep it as an ordinary directory module. Reuse
potential alone is not enough to justify a repository split if independent
versioning and project ownership add more coordination than they remove.

Either way, the module id, name, and ownership boundary stay the same. A
directory module stays under its accepted root in this repository; a Git
subproject is an independently versioned child Concord project at that root.
A first-party child registration looks like:

```json
{
  "project_id": "project-0123456789abcdef",
  "child_projects": [
    {
      "project_id": "project-fedcba9876543210",
      "module_id": "module-0123456789abcdef",
      "path": "modules/agent-file-sync",
      "kind": "git-subproject",
      "required": true
    }
  ]
}
```

`module_id` is optional for an independently owned nested project. When present,
it ties that child root to one parent module, requires the child, and requires
the child map to contain exactly one module with the same id and name. The
parent map keeps that module id, name, and root but lists no parent-owned
source files there. Nested `.git` directories and worktree/submodule `.git`
files are detected and excluded from the parent index. A subtree without Git
metadata must be declared with `kind: "subtree"`. Missing or uninitialized
checkouts, undeclared nested repositories, and children without Concord
adoption are validation findings.

Static imports into a child are reported as project-qualified dependencies
(`project_id` plus child-local module id); they do not transfer ownership.
Parent validation locates the globally installed Concord package, checks that
its major version matches the parent's, and runs its `concord validate`
command from the child project root. It reports the child's status separately.
The child does not need a project-local Concord dependency, and validation
does not install packages or contact the npm registry. Child correctness is established from the
child repository, its specs, tests, configuration, and declared external
dependencies; validation does not clone or inspect consuming projects. A child
must not depend on a consumer's internal files, specs, or tests. Consumer-owned
integration checks remain in the consumer and do not block child validation
while the child satisfies its own contract. A public-contract change may
require separate consumer adaptation and integration checks. The child can
validate its changed contract without knowing its consumers. Validation does
not install, fetch, or contact a remote. A proposal can recommend a
child-project candidate, but proposal
application never creates a repository or converts a directory module.

Existing projects that need nested-root exclusion should read the
[2026-12-25 migration](docs/migration-20261225.md). Converting a directory
module is a separate, explicitly approved migration that needs a
human-provided repository location and a history-preserving transfer plan.
Ordinary directory modules need no Git subproject conversion.

`concord validate` checks an accepted module map when one exists; it does not
evaluate pending proposals. Without a map, it checks the project as one
implicit whole-project module and reports a nonblocking recommendation to
modularize. The focused `concord validate-modules` command follows the same
rule. This lets a project pass the module check before its first semantic
split and lets nested child validation reach projects at the bottom of the
subproject tree. The
implicit module is only a validation boundary: Concord does not save it or
assign it a durable module ID. `concord validate-modules`
checks directory ownership, relationship closure, and dependency cycles. The
tree's Modules tab displays only the accepted map, and Suggested changes shows
current model proposals directly from proposal records. If no accepted map
exists, the tree directs the agent to `concord propose-modules --prompt`.

Read [`specs/model-assisted-modularization.md`](specs/model-assisted-modularization.md),
[`specs/module-proposals.md`](specs/module-proposals.md), and
[`specs/module-validation.md`](specs/module-validation.md) for the prompt,
proposal lifecycle, fixer worklist, and accepted-map gate. The
[2026-12-16 migration guide](docs/migration-20261216.md) retires
the former static `concord modularize` workflow and identifies obsolete local
state to remove. Earlier migration guides retain historical references only.

### Human checks

`concord query --interactive` lists checks that need a person to observe behavior directly. For example, a check might say to open the generated tree in a browser and look for usable navigation. `Do` is the action; `Look for` is the expected visible result. These checks complement automated tests when a human needs to confirm the real user-facing behavior.

After performing a check, use `concord query --pass <id>` if the expected result appeared, `--fail <id> --note "..."` if it did not, or `--unable <id> --note "..."` if you could not perform it. `--reopen <id>` puts it back into the unchecked list for another try. Concord records the result; if the instruction or linked code later changes, an earlier pass becomes stale and needs to be repeated. `concord query --worklist <path>` creates the HTML checklist, and `concord query --answers <file>` imports the submitted results. This is ongoing manual verification, so it stays under `query`, not `migrate`.

### Recording superseded motives

Motive text stays verbatim. Put the relationship in the older motive's visible marker metadata:

```markdown
* {#m-aaaaaa superseded-by=m-bbbbbb} The earlier motive's unchanged text.
```

The attribute is optional; existing motives without it remain unchanged. Its target must resolve to one motive. An older motive may have only one replacement, multiple older motives may share a replacement, and chains are allowed. For example, `m-aaaaaa → m-bbbbbb → m-cccccc` makes `m-cccccc` the current motive while retaining both earlier motives and their text. Self-links, missing or ambiguous IDs, multiple replacements for one motive, malformed attributes, and cycles fail `concord validate`.

Use `concord query --supersession <m-id>` to follow the direct chain and see its current terminal motive. `concord query --sid <m-id>` and `--root <m-id>` include direct supersession relationships. In `concord tree`, the edge reads “superseded by” from the older motive and “supersedes” from the replacement. Specification statements are immutable: changed requirements receive new statement IDs rather than rewriting the old statement. Specs whose derivation ancestry reaches a superseded motive must be removed; `concord validate` reports them in list (44). Replace a still-current requirement with a new statement and a new id rooted in current motives/specs. Links from tests and code to a removed spec become unresolved and block validation until the code/test is retargeted to its replacement or removed. This preserves motive history without keeping obsolete specs active.

### Reviewing implementation regions without specific tests

The checker can tell whether a code region has a unit-test link, but a missing link does not prove that no test exercises its behavior. Use the generated `test-refiner` agent to inspect each open region, look for an existing test that actually exercises it, or add or strengthen tests when needed. The queue groups multiple implemented statements in the same source region into one review candidate. Its count is therefore a count of reviewable regions, not the number of uncovered statement links printed by `diagnostics`.

Start the pass with `concord migrate test-refine --count`. Then start one `test-refiner` agent per available shard, each running `concord migrate test-refine --next --shard <index>/<fanout>` repeatedly. Shards are derived from stable review ids. The returned `next_command` continues the loop and runs `concord diagnostics` before moving past the last open candidate in a file. Each shard runs targeted tests only. After all shards finish, the coordinator runs regular `bin/concord validate` over the integrated work; this workflow does not run the full project suite or `concord validate --full`.

For each region, the agent reads its governing specification and inspects candidate test bodies. The checklist asks it to consider valid expected behavior; expected failures; malformed, missing, unexpected, and boundary inputs; state changes, side effects, persistence, and idempotence; error propagation and diagnostics; failing, unavailable, or slow dependencies and timeout/retry behavior when relevant; ordering, concurrency, and races; cleanup and cancellation; compatibility and round trips; and authorization, isolation, and security boundaries. These are prompts: test relevant dimensions and say why an omission is inapplicable. A matching `@proves` link alone is not evidence that a test covers the behavior.

When an existing unit test genuinely verifies the region, link the code region to that specific test unit using its `@tested-by #ut-xxxxxx` marker. Otherwise, add or strengthen tests with an explicit `#ut-?` or `#it-?` marker, ensure their `@proves` links name the correct specification statements, then add the region-scoped tested-by link. Choose unit only when the test verifies exactly one implementation region in one module; use integration when it intentionally spans regions or modules. Integration tests remain useful evidence but do not close unit-test coverage gaps. If the specification is too vague to determine expected behavior, stop and report the gap for an architect or the human; do not invent a contract or weaken the behavior to close the queue.

Before adding test links, check that the implementation region is cohesive and that its specified behavior is covered by the supplied test units collectively. Multiple units may cover different branches of one cohesive behavior; link each relevant unit. If a file-wide group or other broad region covers independent functions, split its `@implements` groups into cohesive source regions first, then refresh `diagnostics` and fetch new candidates. Never close a broad region with tests that cover only separate pieces of independent behavior.

For a parallel refinement pass, choose a fanout (for example, the number of available agent slots) and launch one generated `link-refiner` agent per shard: `1/N` through `N/N`. Assign every shard exactly once. Candidates are hashed independently, so the same file may be edited by different agents; each agent must reread the current file and verify its directive is still at the reported location before making a minimal patch. If the directive shifted or `--mark` reports a stale candidate, fetch a fresh candidate. Each agent reads the supplied spec, source, and tests; for legacy `@tested-by` links it chooses a test unit only when that call proves a statement implemented by the code region, then scopes the link to that region. It keeps a file-wide relationship only when the whole-file claim is accurate, and removes it when false or unrelated. It runs `concord diagnostics` after the final globally open candidate in each file, as directed by the command response. An agent stops only when its shard returns `available: false` and `next_command: null`; it reports its shard, reviewed count, and any problem to the coordinator. Do not inspect or edit `.concord/link-refinements.json` or `.concord/link-refinements/` manually.

To rebalance when one shard finishes much earlier, tell every active agent to finish its current candidate and stop before calling `--next`. Wait for all agents to confirm they are paused. Run `concord migrate link-refine --count --shard <index>/<old-fanout>` once for each shard under the old fanout. Choose a new fanout for the agents that will continue, then restart them with one unique new shard each. For example, if a three-agent run is reduced to two agents, check `--shard 1/3`, `2/3`, and `3/3`, then relaunch on `1/2` and `2/2`. Do not keep any old assignment running during the new run. The stable review ids and ledger preserve completed decisions while the new fanout redistributes open candidates.

Run one final `concord diagnostics` after integrating all shard work. See the [link-refiner role](roles/link-refiner.md) for the agent's complete procedure.

Use `concord context` to prepare a focused agent handoff from a new intent description. The description is supplied directly; it does not need to be recorded as a motive first. Concord ranks recorded motives by shared content words, then follows their spec links. The pack includes reachable motives and specs, plus tests and code for fixers; it fills the budget with complete node details in graph-distance order and leaves pointers for the remaining nodes. Treat lexical matches as candidates. Read pointer-only material before relying on it.

Run `concord tree` from a project root to create an offline HTML browser of its Concord graph. Open the reported output path in a browser. Use search and type filters to find motives, specifications, tests, and implementation files; select a node to inspect its text or source locations, then follow its incoming and outgoing relationships. When a user asks to see the tree, run `concord tree --output tmp/concord-tree.html` from the project root, open that file in a browser, and show the result.

The description must contain at least two paragraphs and 20 distinct content words. The budget depends on how many related nodes exist; this example allows 18,000 estimated tokens:

```sh
concord context --for architect --intent 'Improve Bash coverage reporting by measuring which executable source lines the project’s Bash tests exercise. Keep the report connected to the existing coverage command and test scripts.

Show which executable lines remain uncovered so maintainers can identify missing test cases. Preserve the current Bash test workflow, and leave report format or other behavior changes unspecified unless required by the request.' --budget 18000
```

Concord has no model access and cannot infer that different wording describes the same capability. If the description is too short or no recorded motives match, `concord context` exits with an error and asks the calling agent to generalize the user's request into 2–3 complete paragraphs. Explain the underlying capability or domain, affected area, desired outcome, and known constraints; preserve the request, label inferences, and do not add requirements. Retry with that fuller description. If it still has no matches, report that limitation instead of pretending the context pack is complete.

For Bash projects, `concord init` configures source-line measurement when it can identify Bash tests and implementation files. Bash runs can also be declared in `concord.json` with `"runner": "bash"` on a coverage run; each recognized Bash test script runs as one test unit. The coverage report maps traced Bash source lines to those scripts and lists executable command lines no test reached as uncovered. See [Bash coverage setup](docs/migration-20261117.md).

Python projects can enable the `python` reader for `.py` files and declare Python test suites with the `pytest` coverage runner. The reader recognizes pytest-style test functions and methods and requires stable `#ut-` or `#it-` identities. The runner requires Python 3.9+, pytest 7.0+, coverage.py 7.0+, and pytest-cov 4.1+.

### Reviewing statement granularity and motive context

Concord's content review checks whether each specification statement is one coherent, independently testable obligation and whether each motive carries its full human intent without relying on prior conversation. Start with `concord review-content`; while `concord review-content --count` is greater than zero, launch parallel `content-reviewer` agents up to the harness limit. Each reviewer runs `concord review-content --nextreview`, examines one item, and returns an evidence-based verdict with the returned `remaining_count`. Reviewers are read-only and do not record findings. The coordinator verifies the returned candidate and records its verdict with `concord review-content --mark <id> <verdict> --note "<evidence>"`; every verdict, including `adequate`, requires an evidence note. The queue tells the reviewer and coordinator when to continue. Use the normal architect-then-fixer process to split broad specifications or correct a motive. If the referent for a motive cannot be established from durable human-source artifacts, the reviewer reports `human-clarification` rather than guessing.

**Do not inspect or edit `.concord/content-reviews/` manually.** Use `concord review-content` to count, claim, and record findings. See the [content-reviewer role](roles/content-reviewer.md) and [content-review specification](specs/content-review.md).

Concord enforces traceability and coverage rules; people still decide whether a specification is right and whether a test meaningfully exercises it. The goal is to make those judgments reviewable and durable instead of implicit.

## Running Concord's tests

Run the default incremental test command with `npm test`; run every declared test suite
with `npm run test:full`. Run the targeted browser suite with
`npm run test:website`. The declared test commands preserve runner output and report elapsed wall time.
The explicit full command runs every declared suite; the targeted website command
accepts Jest arguments. Machine-readable test output remains on stdout, and
failures preserve the runner's exit status.

On a fresh checkout without Playwright Chromium, run
`npm run install:website-browser` once before `npm run test:full`; the browser is stored
under the project's ignored `tmp/` directory.

### Incremental test and coverage runs

`npm test`, `concord test`, `concord spec-coverage`, and `concord validate`
reuse passing evidence and check only affected work after a completed baseline.
Use `npm run test:full`, `concord test --full`, `concord spec-coverage --full`,
or `concord validate --full` for a deliberate full audit. The first test or
coverage run after cache loss creates a full baseline. Explicit change roots
may be supplied when a direct edit was not recorded:

```sh
concord test --changed modules/core.js
concord spec-coverage --changed '#s-abc123' modules/core.js
```

The cache stores versioned successful checkpoints and per-test execution
records atomically. Clean Git projects compare tree identities first. Dirty
worktrees use changed paths, the Concord dirty journal, index metadata and file
size/modification-time fast checks; changed candidates are hashed. Existing
per-test records compare content identities, Concord relationships, static
dependency edges, prior source execution, module ownership, runner/configuration
fingerprints, and the declared test environment before reuse. By default Concord fingerprints `CI`, `HOME`, `LANG`,
`LC_ALL`, `NODE_ENV`, `PATH`, and `TZ`; add project-specific inputs to
`coverage.environment_variables` in `concord.json`, for example
`["API_MODE", "SERVICE_URL"]`. Changes to undeclared launcher variables do
not invalidate the baseline.
File metadata locates candidate changes; unchanged metadata is the configured
fast check, while changed candidates are rehashed before evidence is reused. A changed test file is
run as a file; tests that reached a changed source file, including through
recorded transitive dependencies, are selected. Unit and integration identities
remain distinct.

The default full-run threshold is 60 percent of test units after dependency
expansion. Dynamic, child-process, unresolved or unsupported dependencies expand
the candidate set to their suite; Concord reports the affected count and the
reason before a broad full fallback. Shared setup or runner changes invalidate
only tests that consume them. A failed or interrupted run leaves the
last completed records and measurement intact. Incremental coverage reports
the tests run and reused, invalidation reasons, fallback status, source/test
records, and measurement revision; it replaces the stored measurement only
after the merged view is complete. Use `concord clean` to discard incremental
records and the completed coverage measurement; `concord clean` removes
checkpoints and the next test or coverage command rebuilds a full baseline.
Documentation-only changes outside the runtime input inventory do not by
themselves make a completed runtime coverage measurement stale; Concord still
checks their links and integrity during validation.

Every `concord <subcommand>` invocation also writes one line to stderr in the
form `Concord elapsed [<subcommand>]: 1.234s (1234 ms)`. Long-running commands
that build the project model report measured phases separately, such as
configuration/cache setup, source discovery and parsing, relationship
indexing, analysis, and validation. Timing uses a monotonic clock; it never
changes command stdout or exit status. The master command reports once even
when a utility returns an error or exits early.

## Learn more

- [Concord process and adoption](specs/concord-process.md)
- [Artifact relationship model](specs/artifact-model.md)
- [Command ownership and library interfaces](specs/command-architecture.md)
- [Artifact markers and relationships](specs/artifact-markers.md)
- [Source reading](specs/project-source-reading.md) · [path utilities](specs/project-path-utilities.md) · [language registry](specs/language-registry.md) · [language readers](specs/language-readers.md) · [artifact parsing](specs/artifact-parsing.md) · [directive syntax](specs/test-directive-syntax.md) · [sidecar overlay](specs/sidecar-overlay.md)
- [Source text utilities](specs/source-text-utilities.md) · [query term analysis](specs/query-term-analysis.md)
- [Implementation-region index](specs/implementation-region-index.md) · [test-source parser](specs/test-source-parser.md) · [implementation-reference parser](specs/implementation-reference-parsing.md) · [reference syntax](specs/artifact-reference-syntax.md) · [Markdown structure](specs/artifact-markdown-structure.md)
- [Query ID errors](specs/query-id-problems.md) · [query observations](specs/query-observation.md) · [query verdict transitions](specs/query-state-transitions.md) · [query check-target hashes](specs/query-check-target-hashes.md) · [worklist page rendering](specs/worklist-page-rendering.md)
- [Artifact ID minting](specs/artifact-id-minting.md)
- [Relationship model](specs/relationship-index.md) · [project relationship context](specs/project-relationship-context.md) · [root analysis](specs/specification-roots.md) · [specification analysis](specs/specification-analysis.md) · [unit coverage analysis](specs/unit-coverage-analysis.md) · [implementation-reference parsing](specs/implementation-reference-parsing.md) · [artifact model helpers](specs/artifact-model-helpers.md)
- [Project-wide source indexes](modules/concord-core/specs/concord-core/project-wide-indexes.md)
- [Definitions](specs/specification-definitions.md) · [marker validation](specs/artifact-marker-validation.md) · [observation analysis](specs/observation-analysis.md)
- [Guidance reference analysis](specs/guidance-reference-analysis.md) · [motive ruling analysis](specs/motive-ruling-analysis.md) · [relationship analysis](specs/relationship-analysis.md) · [diagnostic rendering](specs/diagnostic-rendering.md)
- [Validation policy](specs/validation-policy.md) · [gate footer](specs/gate-footer-rendering.md) · [remapping](specs/artifact-remapping.md) · [identity remapping](specs/implementation-identity-remapping.md) · [test identity remapping](specs/test-identity-remapping.md) · [reference remapping](specs/artifact-reference-remapping.md) · [observation remapping](specs/observation-remapping.md) · [specification integrity](specs/specification-integrity.md) · [cache](specs/parse-cache.md) · [artifact migrations](specs/artifact-migrations.md)
- [Tag retrieval](specs/tag-retrieval.md)
- [Test coverage](specs/spec-coverage.md)
- [Migration guides](docs/)
- [Migration guide for projects before 2026-11-23](docs/migration-20261123.md)
- [Migration guide for separate intent and guidance files](docs/migration-20261125.md)
- [Migration guide for specific test-unit links](docs/migration-20261126.md)
- [Historical migration to `#t-` test identities, superseded for identities by the 2026-12-08 guide](docs/migration-20261127.md)
- [Migration guide for module-aware unit and integration test kinds](docs/migration-20261208.md)
- [Migration guide for stable module names and the former command shim](docs/migration-20261211.md)
- [Migration guide for one-module specification and test files](docs/migration-20261212.md)
- [Migration guide for responsibility-based Concord names](docs/migration-20261213.md)
- [Migration guide for required module names](docs/migration-20261214.md)
- [Migration guide for strict coverage results](docs/migration-20261219.md)
- [Hash-free specification links and immutable statements](docs/migration-20261212.md#remove-hashes-from-specification-links)
- [Incremental successful-evidence checkpoints](docs/migration-20261228.md)
- [All specifications](specs/)
