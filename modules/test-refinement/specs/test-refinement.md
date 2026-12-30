# Concord: test refinement

Statement ids: complete


Give an agent a repeatable process for each implementation region that lacks a specific test-unit link. The agent determines whether an existing test unit verifies the region, strengthens or adds tests when needed, and links the code region to the verifying test unit.


* {#d-al888b} **Uncovered implementation region** — one effective source region carrying one or more `@implements` links for which at least one implemented statement has no valid, specific `@tested-by #ut-<id>` link to a unit test that proves that same statement.

* {#d-53d6rh} **Review candidate** — one uncovered implementation region, its implemented statement ids and text, its exact source snippet, and the parsed test units whose proof links overlap those statements.

## Test checklist

* {#s-9s9ypf <m-1qg3ua} For each behavior in the region, evaluate the following test dimensions when applicable and record why a dimension does not apply when that decision is not self-evident: expected behavior for valid inputs; expected failure or rejection; malformed, unexpected, boundary, and missing inputs; state changes, side effects, persistence, and repeated calls or idempotence; error propagation and useful diagnostics; unavailable, failing, or slow dependencies, including timeout and retry behavior when the implementation defines it; ordering, concurrency, and race behavior when callers can overlap or order matters; cleanup, cancellation, and resource release when resources are acquired; compatibility and round-trip behavior when formats or public interfaces require it; authorization, isolation, and security boundaries when behavior crosses a trust boundary.


## Command

* {#s-yvj3ha <arch} `concord migrate test-refine --count [--shard <index>/<fanout>]` prints only the number of open review candidates in the project or selected shard.

* {#s-m8rxw7 <arch} `concord migrate test-refine --next [--shard <index>/<fanout>]` prints one JSON object containing a review id, source file and line range, implementation region snippet, all statements implemented by that region, the subset that lacks a valid test-unit link, candidate parsed test units that prove one or more statements implemented by that region (including statements that already have valid test-unit links), the shard-local remaining count, file-completion information, a checklist, and review instructions.

* {#s-hwbgwq <arch} When multiple implementation regions are open, the review queue orders them by project-relative source path, then first source line, then review id; `--next` returns the first candidate in that order.

* {#s-lw15dh <arch,m-z2a132} Each `--next` candidate identifies whether its implementation group is file-wide or source-region scoped.

* {#s-dsl00i <arch} Candidate test units include their stable target identity when valid, source snippet, line range, and the specification statements they prove; if the identity is missing or invalid, the candidate states that status and retains its file and line range without rendering a fabricated target such as `#null`. They are clues for inspecting the region's full behavior, not proof that its uncovered subset is tested.

* {#s-t0cf5b <arch} A review id is deterministic for the implementation source path, effective region boundaries, and sorted implemented statement ids. A candidate belongs to exactly one shard, selected by hashing its review id and taking the digest value modulo the fanout plus one; shard indices are one-based.

* {#s-ll0bzw <arch} `--count` and `--next` use the same candidate set and shard assignment. A candidate is open exactly while at least one statement implemented by its region lacks a valid specific test-unit link.

* {#s-tjult6 <arch} The command accepts exactly one of `--count` or `--next`, optionally followed by one `--shard <index>/<fanout>`. Malformed or conflicting arguments print usage and exit 2.

* {#s-yedf9w <arch} If no candidate is available, `--next` prints JSON with `available: false`, `remaining_count: 0`, and `next_command: null`, and exits 0.

* {#s-dinlgw <arch} If a candidate is available, `--next` returns `next_command` to request another candidate in the same shard. When it is the last open candidate in its source file across all shards, the command says that the file is complete and sets `next_command` to run `concord diagnostics` before requesting another candidate.

* {#s-ww297v <arch} The command does not mark a candidate complete. It disappears from the queue only after the implementation region links to a valid specific `#ut-` unit test that proves every implemented statement in the region; an `#it-` integration test never closes the candidate.

* {#s-3hllks <arch} The command never infers behavioral coverage from a matching `@proves` link alone. The reviewing agent inspects the region, specification, test-unit body, and checklist to determine whether the test exercises the relevant behavior.

* {#s-9wsgt4 <m-sirx20} Test-refinement continuation commands use the globally installed `concord` command from the adopting project root; no source-checkout command variant is given to adopting-project agents.

## Agent process

* {#g-9oairi for=test-refiner} The generated `test-refiner` agent runs `agents-sync`, reads the project instructions and this specification, then repeatedly runs `migrate test-refine --next` until the queue is empty or it cannot proceed honestly.

* {#g-apg0af for=test-refiner} For each candidate, the agent reads the governing specification, implementation snippet, and candidate test units; checks the checklist; and inspects test bodies rather than trusting their names or links.

* {#g-guwa0x for=test-refiner} If an existing unit test genuinely exercises the behavior, the agent ensures its proof links identify the implemented statements and adds a region-scoped `@tested-by #ut-<id>` link to the implementation. If the test lacks a stable identity marker, the agent adds one with a placeholder and runs `concord remap` before linking it.

* {#g-ardoie for=test-refiner} If existing tests do not exercise the behavior, the agent adds or strengthens tests, gives every new unit test a stable `#ut-` marker and every new integration test a stable `#it-` marker, links their test units to the appropriate specification statements, then adds the region-scoped `@tested-by #ut-<id>` link to a unit test that actually verifies each implemented statement.

* {#s-tn5eaa <arch,m-z2a132} Before adding test-unit links, the agent narrows a file-wide or otherwise overbroad `@implements` group when it covers independent code behaviors. It splits that group into cohesive source regions, runs `diagnostics`, and fetches fresh candidates before linking tests. Multiple test units may cover different branches of one cohesive region; the agent links every relevant unit and considers the region covered only when their assertions collectively verify its specified behavior. It never closes a broad candidate with links to tests that cover only separate pieces of independent behavior.
* {#s-q45siv <arch,m-itacmk} The test-refiner uses `#ut-` only for a test that verifies exactly one implementation region in one module.
* {#s-jzskz4 <arch,m-itacmk} The test-refiner uses `#it-` for a test that intentionally verifies behavior across implementation regions or modules.
* {#s-3flano <arch,m-itacmk} Integration tests and unclassified legacy test units may be inspected as evidence, but they do not close an implementation region's missing-unit-test candidate.
* {#g-w33h0o for=test-refiner} The agent does not change specifications. If the specification does not make the required behavior clear enough to test, the agent stops on that candidate and reports the specific ambiguity for an architect or human to resolve.

* {#g-jg8wve for=test-refiner} The agent does not claim behavioral coverage merely to clear a queue item, does not delete or weaken behavior, and does not edit Concord's generated coverage or review state by hand.

* {#g-ln4w80 <m-7wmknz for=test-refiner} After edits, the agent runs `concord diagnostics`; it continues with the returned `next_command`, which runs `concord diagnostics` at each source-file boundary. Each shard runs only targeted tests for its edits and reports exact evidence. After every assigned shard finishes, the coordinator integrates the edits, recomputes the affected set, and runs regular `concord validate`. This workflow does not run or request the full project test suite or `concord validate --full`.

* {#g-2o6dic for=test-refiner} Parallel reviewers receive distinct shards. Reviewers reread current files before editing; if another reviewer changed the candidate or shared test file, they refresh the map and candidate before proceeding.

* {#g-mxnv5l for=test-refiner} Completion reports the reviewed count, any queue remaining, test units reused or added, checklist dimensions considered, and candidates blocked by unclear specifications.
