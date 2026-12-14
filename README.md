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

If `concord` is not installed yet, install it globally and then rerun `concord init`:

```sh
npm install --global @debonet/concord
```

If the project needs Concord pinned as a local development dependency instead of using the global command, install it with:

```sh
npm install --save-dev @debonet/concord --cache ./tmp/npm-cache
```

`concord init` creates missing baseline setup: `concord.json`, the validation and coverage build commands, and the Concord adoption line in the root `AGENTS.md`. It detects configured languages from the project files, preserves existing settings and commands, adds any missing packaged default motives under `intent/concord-defaults/`, and adds a Bash coverage declaration when it finds Bash test scripts and implementation files. It then attempts to install the pre-commit gate. If the gate finds existing specification or coverage issues, init reports them and leaves the hook uninstalled; fix the issues and rerun `concord init`.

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

## Instructions for agents

> **AGENT PROCEDURE · MACHINE-ORIENTED**
>
> 1. Read the project's root `AGENTS.md` and run `concord agents-sync` at the start of the session.
> 2. For behavior changes, update the owning specification first. The architect records the contract and returns a fixer plan.
> 3. The fixer implements that plan in code and tests. Tests link to the statements they verify; code links to its statements and tests.
> 4. After specification edits, run `concord remap`, then `concord validate`. Run the project's full test suite and declared `spec-coverage` target before completing the fix.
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
| `concord validate` | Runs the commit gate and reports completeness separately: a passing gate means no blocking findings, not that every spec is complete or fully evidenced. |
| `concord validate --allow-file-wide` | Temporarily allows otherwise valid file-wide code relationships. |
| `concord validate --allow-uncovered-code` | Temporarily allows implementation regions without a unit-kind test link. |

Validation prints a non-blocking completeness summary before its final gate
result. It counts incomplete spec files, placeholder IDs, statements without
test proof or implementation evidence, and implementation regions without a
unit-test link. These counts include findings from incomplete specs;
the gate result still reports only blocking findings.
| `concord modularize` | Refreshes the module/proposal report and returns the module-naming worklist plus the open recommendation count. |
| `concord modularize --count` | Prints only the current open recommendation count. |
| `concord modularize --name <module-id> "<1-4 words>"` | Saves a short model-supplied display name for an inferred module. |
| `concord modularize --next` | Gives the calling agent specific inspection steps and the evidence for one recommendation. |
| `concord modularize --view <id>` | Shows a chosen open recommendation without changing its place in the queue or its disposition. |
| `concord modularize --mark <id> <disposition> --note "..." --intent <m-id>` | Records the analysis and links the human's disposition to a motive. |
| `concord remap` | Records hashes for new specification ids, retires deleted ids, strips legacy specification-link hashes, and handles legacy semantic-id assignments and retyped references. |
| `concord remap --restore-retired <s-id>...` | Restores exact unchanged retired specification statements; it only reactivates matching integrity records and never edits specifications or retargets links. |
| `concord clean` | Clears the current project's persistent Concord cache. |
| `concord diagnostics` | Produces the project-wide relationship and checker report; add one spec path for a report on that spec. |
| `concord query <option>` | Looks up IDs, roots, test candidates, probes, cross-suite links, guidance, motive supersession chains, and interactive-check status. Also records interactive-check results and creates/imports their worklist. |
| `concord get <tag> [<tag> ...]` | Prints the full content covered by each tag, including a code or test region when the tag identifies one. Accepts ids with or without `#`. |
| `concord find <tag> [<tag> ...]` | Prints the project-relative file and inclusive line range for each tag. Accepts ids with or without `#`. |
| `concord migrate` | Converts legacy project markers. Use its subcommands for part splitting, link proposals, and link/test refinement. |
| `concord spec-coverage` | Checks test execution coverage against linked statements. |
| `concord find-conflicts` | Refreshes ranked conflict candidates among specs, motives and guidance, then prints only the eligible review count. |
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

`get` and `find` use Concord's cached tag index. Repeated lookups reuse the
indexed content and locations; when a source file's size or modification time
changes, Concord refreshes that file's index entries and keeps entries for
unchanged files. `concord clean` clears the index along with the rest of the
project cache. For example:

```sh
concord get '#s-abc123'
concord find m-abc123
concord get s-abc123 m-def456 im-010203
```

`find` prints locations as `<path>:L<start>-L<end>`. An unknown or ambiguous
tag produces a diagnostic and a nonzero exit status.

### Modularization review gate

`concord modularize` returns the module inventory, each module's specification
ids and saved name, and instructions for the model to name every unnamed
module. Ask the model for a concise 1-to-4-word name based on each module's
listed spec statements, then save it with
`concord modularize --name <module-id> "<name>"`. After naming the modules,
run `concord modularize --next` and follow its instructions. Use
`concord modularize --count` when a numeric-only count is needed. To inspect a
particular open recommendation
without advancing or clearing earlier queue items, run
`concord modularize --view <id>`; viewing leaves the queue unchanged. Inspect
the cited statements, motives, code
regions and test units; work out the specific boundary change being suggested;
and check for shared responsibilities, dependencies and counterevidence. Then
explain to the human in plain language what Concord flagged, why, what change
it would mean, and what the static evidence cannot establish. Wait for the
human's decision. Record that decision and rationale verbatim as a new motive
in a configured `intent/` directory, run `concord remap`, and link the motive
when recording the disposition:

```sh
concord modularize --mark <id> acted-upon --note "Summarize the reviewed evidence." --intent m-xxxxxx
concord modularize --mark <id> will-not-act-upon --note "Summarize the reviewed evidence." --intent m-xxxxxx
concord modularize --mark <id> defer-and-ask-later --note "Summarize the reviewed evidence." --intent m-xxxxxx
```

`acted-upon` satisfies the gate while its recommendation evidence stays
current. `will-not-act-upon` suppresses future recommendations with the same
kind and affected paths while its motive remains current; superseding that
motive makes the recommendation eligible for review again. A deferral lets
this commit proceed and becomes open again after the next commit. The reviewed
dispositions are stored in
`.concord/modularization-decisions/`; commit those records with the project.
When an expired deferral reopens, `--next` shows its prior note and tells the
agent to ask the human whether to act, keep the boundary, or defer again.
`concord clean` leaves them intact. `concord validate` refuses to commit while
any current recommendation has no effective disposition. Read
[`specs/modularization.md`](specs/modularization.md) for candidate signals and
record semantics. Names are saved by a stable module id anchored to the
lexicographically smallest persistent implementation-group identity. Spec
changes, other implementation-group membership changes, and file moves keep
the name while that anchor remains in the module. If a module splits, the
result containing its old anchor keeps the name; a result with a new anchor
needs one.

The tree's first tab, **Modules**, lists inferred modules and their defining
specifications. Concord assigns stable module ids and colors, but does not
invent names. The `concord modularize` worklist gives the model each module's
spec ids and asks it to name every unnamed module. Selecting a spec from the
Modules tab keeps Modules active. Selecting a spec from Specs keeps Specs
active; the preference changes when the user directly selects one of those
tabs and browser history restores the saved view. The report generated by
`concord modularize` supplies the current module inventory and open proposals;
the tree adds a **Suggested changes** tab when that report matches the current
project. Selecting a proposal previews the resulting memberships without
changing current ones. A split pairs the source module color with a distinct
color for each result; a merge uses a shared pair of its source colors.

Module rows expand and collapse their spec lists, one at a time, with the same
roll-down and roll-up behavior as file rows. The activated row stays anchored
when possible, and reduced-motion preferences disable the animation. The selected
spec remains highlighted in its module. Re-selecting the current spec leaves
the view and browser history unchanged. Tags for module specs, code, tests and
other mapped artifacts carry their module color in a rounded background; the
viewer chooses white text for colors whose RGB sum is below 381 and black text
for lighter colors.

concord clean clears parse caches and keeps the report, saved module names,
and review decisions. Running concord modularize refreshes the report; the
tree hides it when its graph fingerprint is stale and explains how to refresh.
The [2026-12-08 migration guide](docs/migration-20261208.md) describes the
optional naming and visualization workflow.

A `specification-split` identifies a specification statement whose removal
disconnects implementation groups in Concord's global graph. The graph links
each `@implements` group to its specifications and joins groups whose source
regions overlap or whose files have direct, statically detected local
dependencies. Test overlap is reported as evidence, not treated as a code
dependency. It uses biconnected components to distinguish a cohesive cluster
from a chain of bridge-only links: a spec-split candidate must leave at least
two file-disjoint partitions with multiple implementation groups, and at
least one partition must contain a cohesive biconnected component. It examines
articulation specs throughout the block-cut decomposition, so nested candidate
boundaries are considered without a global pair-separation score. The report
shows the candidate statement, cohesive components, and code-file partitions
that could become independent if the statement were replaced with separate
obligations. Concord does not invent that replacement wording; the reviewing
agent inspects the contract and code, proposes statements such as X and Y, and
names which files each would cover. The agent should check for indirect or
runtime coupling and retain any necessary integration obligation.

### Human checks

`concord query --interactive` lists checks that need a person to observe behavior directly. For example, a check might say to open the generated tree in a browser and look for usable navigation. `Do` is the action; `Look for` is the expected visible result. These checks complement automated tests when a human needs to confirm the real user-facing behavior.

After performing a check, use `concord query --pass <id>` if the expected result appeared, `--fail <id> --note "..."` if it did not, or `--unable <id> --note "..."` if you could not perform it. `--reopen <id>` puts it back into the unchecked list for another try. Concord records the result; if the instruction or linked code later changes, an earlier pass becomes stale and needs to be repeated. `concord query --worklist <path>` creates the HTML checklist, and `concord query --answers <file>` imports the submitted results. This is ongoing manual verification, so it stays under `query`, not `migrate`.

### Recording superseded motives

Motive text stays verbatim. Put the relationship in the older motive's visible marker metadata:

```markdown
* {#m-aaaaaa superseded-by=m-bbbbbb} The earlier motive's unchanged text.
```

The attribute is optional; existing motives without it remain unchanged. Its target must resolve to one motive. An older motive may have only one replacement, multiple older motives may share a replacement, and chains are allowed. For example, `m-aaaaaa → m-bbbbbb → m-cccccc` makes `m-cccccc` the current motive while retaining both earlier motives and their text. Self-links, missing or ambiguous IDs, multiple replacements for one motive, malformed attributes, and cycles fail `concord validate`.

Use `concord query --supersession <m-id>` to follow the direct chain and see its current terminal motive. `concord query --sid <m-id>` and `--root <m-id>` include direct supersession relationships. In `concord tree`, the edge reads “superseded by” from the older motive and “supersedes” from the replacement. `concord find-conflicts` excludes superseded motives as current motive claims. Specification statements are immutable: changed requirements receive new statement IDs rather than rewriting the old statement. Specs whose derivation ancestry reaches a superseded motive must be removed; `concord validate` reports them in list (44). Replace a still-current requirement with a new statement and a new id rooted in current motives/specs. Links from tests and code to a removed spec become unresolved and block validation until the code/test is retargeted to its replacement or removed. This preserves motive history without keeping obsolete specs active.

### Reviewing implementation regions without specific tests

The checker can tell whether a code region has a unit-test link, but a missing link does not prove that no test exercises its behavior. Use the generated `test-refiner` agent to inspect each open region, look for an existing test that actually exercises it, or add or strengthen tests when needed. The queue groups multiple implemented statements in the same source region into one review candidate. Its count is therefore a count of reviewable regions, not the number of uncovered statement links printed by `diagnostics`.

Start the pass with `concord migrate test-refine --count`. Then start one `test-refiner` agent per available shard, each running `concord migrate test-refine --next --shard <index>/<fanout>` repeatedly. Shards are derived from stable review ids. The returned `next_command` continues the loop and runs `concord diagnostics` before moving past the last open candidate in a file. Run a final `concord diagnostics`, the full test suite, and `concord spec-coverage` after all shards finish.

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

### Reviewing possible spec conflicts

Run `concord find-conflicts` first. While `concord find-conflicts --count` is greater than zero, launch conflict-reviewer agents in parallel up to the harness limit. Each reviewer claims its own item with `concord find-conflicts --nextreview`; the coordinator records returned verdicts with `concord find-conflicts --mark <id> <status>`.

**Never inspect or edit `spec-conflicts.json` manually.** `find-conflicts` owns the queue and ledger. Reviewers examine candidates; they do not modify the ledger. See the [conflict-reviewer role](roles/conflict-reviewer.md) and [conflict procedure](specs/spec-conflicts.md).

### Reviewing statement granularity and motive context

Concord's content review checks whether each specification statement is one coherent, independently testable obligation and whether each motive carries its full human intent without relying on prior conversation. Start with `concord review-content`; while `concord review-content --count` is greater than zero, launch parallel `content-reviewer` agents up to the harness limit. Each reviewer runs `concord review-content --nextreview`, examines one item, and returns an evidence-based verdict with the returned `remaining_count`. Reviewers are read-only and do not record findings. The coordinator verifies the returned candidate and records its verdict with `concord review-content --mark <id> <verdict> --note "<evidence>"`; every verdict, including `adequate`, requires an evidence note. The queue tells the reviewer and coordinator when to continue. Use the normal architect-then-fixer process to split broad specifications or correct a motive. If the referent for a motive cannot be established from durable human-source artifacts, the reviewer reports `human-clarification` rather than guessing.

**Do not inspect or edit `.concord/content-reviews/` manually.** Use `concord review-content` to count, claim, and record findings. See the [content-reviewer role](roles/content-reviewer.md) and [content-review specification](specs/content-review.md).

Concord enforces traceability and coverage rules; people still decide whether a specification is right and whether a test meaningfully exercises it. The goal is to make those judgments reviewable and durable instead of implicit.

## Running Concord's tests

Run the full test suite with `npm test`. It includes a browser-based website
test. On a fresh checkout without Playwright Chromium, run
`npm run install:website-browser` once before `npm test`; the browser is stored
under the project's ignored `tmp/` directory.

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
- [Definitions](specs/specification-definitions.md) · [marker validation](specs/artifact-marker-validation.md) · [observation analysis](specs/observation-analysis.md)
- [Guidance reference analysis](specs/guidance-reference-analysis.md) · [motive ruling analysis](specs/motive-ruling-analysis.md) · [relationship analysis](specs/relationship-analysis.md) · [diagnostic rendering](specs/diagnostic-rendering.md)
- [Validation policy](specs/validation-policy.md) · [gate footer](specs/gate-footer-rendering.md) · [remapping](specs/artifact-remapping.md) · [identity remapping](specs/implementation-identity-remapping.md) · [test identity remapping](specs/test-identity-remapping.md) · [reference remapping](specs/artifact-reference-remapping.md) · [observation remapping](specs/observation-remapping.md) · [specification integrity](specs/specification-integrity.md) · [cache](specs/parse-cache.md) · [artifact migrations](specs/artifact-migrations.md)
- [Tag retrieval](specs/tag-retrieval.md)
- [Test coverage](specs/spec-coverage.md)
- [Conflict detection](specs/spec-conflicts.md)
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
- [Hash-free specification links and immutable statements](docs/migration-20261212.md#remove-hashes-from-specification-links)
- [All specifications](specs/)
