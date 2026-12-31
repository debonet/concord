# Spec Coverage

Statement ids: complete

  {#s-1lktaq <arch} A test environment name that resolves neither as `jest-environment-<name>` nor as `<name>` is passed to Jest unchanged.
* {#s-2bk6kc <arch} The measurement records a content hash for every test file run.
* {#s-vt8d3r <m-estime} Each completed test-file record stores that file's elapsed execution time in milliseconds from its most recent completed run; incremental reuse preserves the saved duration and an executed test file replaces its duration with the new run's value.
* {#s-vt8d4s <m-estime} A refresh estimate sums the saved elapsed durations for the test files selected for execution, labels the result as an estimate, and does not include test files that will be reused.
* {#s-2c5too <arch} When a test executes a built bundle that has no source map,
  none of the bundle's execution is attributed to any source file, and the
  bundle is listed under Unmeasured execution with the test that executed
  it.
* {#s-2ggdsa <arch} An entry whose region a test now executes is discharged and
  is listed as removable.
* {#s-2hdwqq <arch} A V8 dump without a `result` array contributes no executed
  source lines.
* {#s-2ievqg <arch} Each region gives its file,
  first and last line, the tests that execute it, the statements those tests
  prove, and the owner specs of those tests.
* {#s-3afft9 <arch} A V8 coverage entry with a malformed file URL or a valid
  file URL whose source file is unavailable when collected is skipped; it
  contributes no source execution to the measurement.
* {#s-3dd31f <m-hcwpy6} (a) **Uncovered**: each region executed by no test, naming
  the file and line range, grouped by its classification: unclassified
  first, then `missing-test`, then `unspecified`.
* {#s-446dq0 <arch} A source line executed during an in-process `test` or `it`
  invocation is attributed to that invocation's source test unit, including
  when other tests execute concurrently.
* {#s-4ne8xs <m-hcwpy6} A classification never removes a region from the report:
  a classified region is listed under its verdict, with the entry's reason,
  every run until a test executes it.
* {#s-4ppmq1 <arch} The full map's JSON data contains, per region, the fields
  above, with the measurement's granularity, revision and time.
* {#s-5d2c66 <arch} When a source or test file's current contents differ from
  the contents measured, every output that names that file or a region
  attributed to a test in that file says its measurement is stale.

### The report

* {#s-6qaxu0 <m-hcwpy6} The report opens with the measurement's granularity,
  revision, time, dirty flag and suite counts, then four lists.
* {#s-9prjr2 <arch} When a suite fails to start, is interrupted, or cannot
  produce complete execution records, the command names the suite and reason
  on stderr, keeps the previous completed measurement and exits non-zero.
* {#s-vc6f91 <arch} When a Jest suite has failed assertions, its failure report
  includes each failed test's name and failure messages, even when the suite
  also emits other diagnostics.
* {#s-pycov2 <m-pycov1} When an incomplete coverage run has current-run test or source-execution data, the command prints a clearly labeled partial-coverage summary with the available suite counts, source-file and executed-line counts, and attribution gaps; it identifies the data as incomplete and not saved as a completed measurement. If no current-run coverage data was produced, the command says so. In both cases it keeps the previous completed measurement and exits nonzero.
* {#s-a15jla <arch} For a root it does the same over the tests
  proving any statement beneath it through any number of conclusions.
* {#s-aw1u7o <arch} No other command runs it: `npm test`, its `pretest`, the web
  suite run and `concord diagnostics` never invoke it.
* {#s-awzsyv <arch} A completed measurement records each suite's passed, failed
  and skipped test counts.
* {#s-azai1i <arch} The measurement attributes execution to the mapped executable
  source line even when the source-map column differs from a recorded
  statement-start column.
* {#s-ba6b5c <arch} An entry applies to the region whose text hashes to its
  recorded hash, at its recorded range or, when the code has moved, at the
  range in the same file where that text now lies. {#s-bbd75g <arch} A measurement has no time limit; queries and `--report` run
  no suite and read only the last measurement, the specs and the test files.

## Dependencies

* `concord diagnostics` (`specs/relationship-analysis.md`): which statements each test
  proves and its owner specs.
* `specs/spec-coverage-source-scope.md` defines the source files measured by a coverage run.
* The jest runs, the commands before them, the source in scope and the
  review file the project declares (`specs/concord-process.md`, The
  settings file, and What varies by project).

## Error Handling

* {#s-bfp0se <arch} When the wrapped Jest environment defines `handleTestEvent`, the measurement forwards each event to it as well as to its own event handler.
* {#s-bi8reu <arch} It runs each suite with
  that suite's own setup files and guards unchanged.
* {#s-k4mz2p <arch} The coverage setup registers `beforeEach` and `afterEach` window hooks for Jest environments without event-driven test-window handling; those hooks open and close one test's coverage window, and remain inert when event-driven handling is active.

### The map

* {#s-c0jwlj <arch} When a report is produced, its source-region execution
  attribution reflects the per-test coverage records in the last completed
  measurement.
* {#s-coz6kt <arch} Every command output that presents a completed measurement states
  whether that measurement used `file` or `test` granularity.
* {#s-ddknwk <arch} A process a test starts whose execution the measurement
  cannot collect is listed under Unmeasured execution (The report, below)
  with the test and the command it ran. {#s-dokd3g <arch} It never writes `data/`, `specs/`, `implementation_notes/`,
  `src/`, any test file, any `package.json`, any jest configuration, or the
  review file (Classification, below). {#s-e31j3s <m-hcwpy6} For each source file the map gives regions: maximal runs of
  executable lines whose executing tests are the same set, blank and comment
  lines inside a run not breaking it. {#s-exgipl <m-hcwpy6} A source line executed by a process a test
  starts, or by any process that process starts in turn, is attributed as
  if the test's own process had executed it: to the test running when the
  first such process was started, or to every test in the file when it was
  started outside any one test.
* {#s-6q4w9e <m-9f4e1c} When a test evaluates project JavaScript outside normal
  module loading, the test runner supplies that source file's identity and
  attributes the evaluated statements to the test unit that performed the
  evaluation.
* {#s-nv4vru <arch} For dynamically evaluated source, the runner collects execution
  counters from callbacks and exported functions invoked later in the same
  test and flushes them before closing that test's attribution window.
* {#s-b7m4q2 <arch} When a test runner evaluates project JavaScript with a
  generated wrapper or template, it maps execution locations to the original
  source file's line numbers without wrapper-only line offsets.
* {#s-f728ge <m-hcwpy6} (b) **Covered but unspecified**: each region executed by
  at least one test and only by tests that prove no statement, naming the file,
  the line range, those tests and their owner specs.
* {#s-ficxlp <arch} A completed measurement records whether its granularity is
  `file` or `test`.
* {#s-g34sjl <m-hcwpy6} `--sid <id>` prints the statement's spec and line, the
  tests that prove it, and every region those tests execute, each with its
  file and line range. {#s-y27nq4 <m-xt9c3k} A full coverage run and `--report` exit nonzero when any
  finding appears under **Uncovered**, **Covered but unspecified**,
  **Review file problems**, or **Unmeasured execution**. They print the complete
  report whether they succeed or fail; they exit zero only when all four lists
  are empty. Focused query modes keep their separately specified exit behavior.
* {#s-c05bac <m-9f4e1c} `concord validate` verifies current runtime coverage for every executable source region and fails on unclassified, unexecuted, covered-but-unspecified, malformed or stale review, or unmeasured-execution findings.
* {#s-9704c3 <m-9f4e1c} `concord validate` uses a coverage measurement only when its source, test, specification, relationship, module, dependency, runner, and configuration inputs are proven current; missing or uncertain evidence blocks validation until a complete measurement is made.
* {#s-8v5k2d <m-xt9c3k} A `--sid <id>` query that reports `no test proves <id>` exits non-zero.
* {#s-4h0x2n <m-xt9c3k} A `--file <path>` query exits non-zero when any printed source region is marked `uncovered`, while still printing the complete file result.

### Statement impact

* {#s-ghfwp5 <arch} A Bash coverage run with no matching test scripts is incomplete;
  the command names the run on stderr, keeps the previous completed
  measurement and exits non-zero.

### What it writes

* {#s-gk5w7x <arch} A completed measurement records the time it was taken.
* {#s-glhene <arch} A V8 script entry without a `functions` array contributes no
  executed source lines.
* {#s-h9g0we <arch} Each stale review entry appears under **Review file problems**.
  {#s-hs8u5y <arch} At `file` granularity, a source line executed during a test-file
  run is attributed to every test unit in that file.
* {#s-i5esri <arch} That includes at least
  every process started with an environment that does not carry the
  measurement's own settings onward, and every Node.js process that exited
  without its execution having been collected.
* {#s-ifdflw <arch} If the measurement cannot rewrite a spawned process's arguments to carry its collection settings, it starts the process with the original arguments; if it collects no execution, the process appears under Unmeasured execution.
* {#s-igoasz <arch} A line executed in a built bundle is attributed to the source
  line the bundle's source map maps it to, so a source file reached only
  through a bundle is credited to the tests that executed the bundle.
  {#s-ii54an <arch} Every source file in scope appears in the measurement,
  even when no test loads. {#s-itmj4d <arch} A completed measurement records the git revision.
* {#s-j6v4nq <arch} An entry is a bullet line `* <path>:<first>-<last> <hash>
  <verdict> — <reason>`: the source path from the repo root, the line range,
  the hash of the region's text (seven lowercase hexadecimal characters,
  computed as a statement's hash in `specs/artifact-model.md`, The text hash), the
  verdict `missing-test` or `unspecified`, and a non-empty reason.
  {#s-jgxw8n <m-hcwpy6} The coverage map attributes a test to a statement
  only when `concord diagnostics` reports that test as proving the statement.
* {#s-jr9fxe <arch} An entry
  whose text is found nowhere in its file, or whose range matches no measured
  source region, is stale.
* {#s-k46usp <arch} (c) **Review file problems**: each malformed review entry
  (Classification, below).
  {#s-kgz2ns <arch} Each discharged review entry appears under **Review file problems**.
* {#s-kmdwax <arch} A `--file` path outside the source in scope is named on
  stderr with nothing on stdout and a non-zero exit.
* {#s-kmo08a <arch} If neither source instrumenter can parse a source file, the measurement records no executable statement positions for that file.
* {#s-kp5fav <m-hcwpy6} A person or an architect classifies an uncovered region by
  an entry in the committed review file `spec-coverage-review.md` at the repo
  root, so the question is not asked again on the next run.
* {#s-l8hvhd <arch} For each source statement, coverage uses the execution count of
  its innermost containing V8 function range; a statement with no containing
  range has count zero.
* {#s-lhwdqe <arch} For an id no spec marks, or a duplicate id, it names the
  problem on stderr, prints nothing on stdout and exits non-zero.

### Classification

* {#s-m0ujxb <arch} Any other line in the file is ignored; a bullet line opening
  with a path and a line range that does not follow the form is malformed.
* {#s-m3tqg6 <arch} Source line numbers shown in coverage output use the
  original source file's numbering, regardless of transformations applied
  to load the file.
* {#s-m9434k <arch} A `--file` path inside the source in scope that the last
  measurement does not hold (a file added since) is named with the words
  `not in the last measurement`.
* {#s-mrpnyc <arch probe} A completed Jest measurement contains per-test
  coverage records for its configured suite.
* {#s-nk7r14 <arch} An argument the command does not recognise prints a usage line
  on stderr, runs nothing, and exits 2.
{#s-nxes74 <arch} An in-scope source file that no test loads has all its
  executable lines recorded as uncovered.
* {#s-pbndjp <arch} A region appears in **Uncovered** only when no test executes it;
  a region executed by one or more tests that prove no statement appears in
  **Covered but unspecified**, not in **Uncovered**.
* {#s-poh5ca <arch} A Jest transformer that changes source line positions supplies
  a source map from transformed lines to the source file. If the measurement
  cannot map transformed lines to source lines, it names the suite on stderr,
  keeps the previous completed measurement and exits non-zero.
  {#s-pywwqh <arch} The report says the review file is absent when it is missing or
  unreadable.
* {#s-q0tjx6 <arch} When a configured Jest transformer exposes `processAsync`,
  the measurement uses that asynchronous processing entry point as the ordinary
  Jest run does.
* {#s-q18fnp <m-hcwpy6} `npm run spec-coverage -- --sid <id>` prints, from the last
  completed measurement, the source regions the tests proving that
  statement execute (Statement impact, below).
* {#s-qmobm8 <arch} With `--report`, `--sid` or `--file` and no completed
  measurement under the output directory, the command says so on stderr,
  prints nothing on stdout and exits non-zero.
* {#s-qpkoc3 <m-hcwpy6} Each Jest run in a measurement uses the suite's
  ordinary test files, preconditions, worker count and test-concurrency
  settings, with code coverage collected, except the default time limit of a
  test.
* {#s-qxdm0w <arch} A Jest suite reads its configuration from `jest.config.js` when
  that file exists; otherwise it uses the `jest` property of `package.json`,
  or an empty configuration when neither supplies one.
* {#s-r6304g <m-c7c59d} When a source test unit has a valid identity, its per-test coverage record uses its stable `#ut-` or `#it-` tag, preserving the test kind across runs and source-line changes.
* {#s-sb9jpz <arch} If a runtime test invocation cannot be resolved to exactly one
  source test unit, the run is incomplete: the command names the suite and
  invocation on stderr, keeps the previous completed measurement and exits
  non-zero.
* {#s-sy3erx <arch} `npm run spec-coverage -- --file <path>` prints, from the last
  completed measurement, every region of that source file with its
  attribution (The map, below).
* {#s-t0k0n2 <arch} A suite record without an unmeasured-execution list contributes
  no unmeasured executions to the measurement.
* {#s-tinzvo <arch} A line executed while a file loads or in a hook, outside any one
  test, is attributed to every test in that file.
  {#s-tn2pd8 <m-84wkyp} A coverage run whose `runner` is `bash` runs the Bash test scripts
  found under its configured directory, each as one test unit represented by
  its project-relative test path. A run with no `runner` keeps the existing
  Jest behavior.
* {#s-qx8v2t <m-qx8v2p} A coverage run with `runner: "pytest"` requires Python 3.9 or later, pytest 7.0 or later, coverage.py 7.0 or later, and pytest-cov 4.1 or later in the suite's Python environment.
* {#s-qx8v2u <m-qx8v2p} A pytest coverage run invokes `python -m pytest` from the project root over the configured suite directories, preserving the suite's declared collection and setup options while adding Concord's source scope and pytest-cov's per-test context collection.
* {#s-qx8v2v <m-qx8v2p} The pytest-cov test context for each collected item is mapped by that item's Python source path and declaration line to exactly one Concord test unit; parameterized invocations of one declaration map to the same stable `#ut-` or `#it-` identity.
* {#s-pycol2 <m-py6cv1} A pytest coverage run is incomplete when pytest, coverage.py or pytest-cov is absent or below its required version, or when a collected item cannot map to exactly one Concord test unit.
* {#s-qx8v2x <m-qx8v2p} An incomplete pytest coverage run reports its suite and reason, exits nonzero, and preserves the previous completed measurement.
* {#s-pyrun4 <m-py6cv1} Selecting the `pytest` or `bash` runner does not load or inspect Jest-specific runner or configuration modules; only a suite with no explicit runner uses Jest.
* {#s-pyrun5 <m-py6cv1} Incremental input discovery for a pytest suite includes its pytest configuration and applicable `conftest.py` files, and does not read Jest configuration for that suite.
* {#s-pyrun6 <m-py6cv1} Runner fingerprinting resolves and reads the installed Jest package only when at least one configured coverage suite uses Jest; a pytest-only or Bash-only project does not require Jest to be installed.
* {#s-pyrun8 <m-py6cv1} When a runtime test item provides a source path and declaration line but no source column, Concord maps it to a test unit only when exactly one parsed test declaration starts on that line; an ambiguous line remains unmapped.
* {#s-pycol1 <m-py6cv1} For a pytest suite, source execution during module import or test collection that occurs outside any individual test invocation may have no pytest item context; it does not by itself make the coverage run incomplete and does not count as execution by a test unit.

## Observable Behaviour

### Measurement

* {#s-5c73df <m-b4f921} A persisted coverage measurement has schema version `1`; every command that reads it, including incremental test and coverage commands, accepts it only when that version is present and supported.
* {#s-3f92e6 <m-b4f921} A missing or unsupported coverage-measurement schema is treated as no reusable completed measurement; a report or query says the measurement is unavailable or incompatible and directs the user to run a full `concord spec-coverage` measurement.

* {#s-u50lci <arch} A valid source-map entry for an executed generated source
  location identifies the original source file. {#s-u7iaqo <arch} Coverage reported from a child process is attributed to the
  source test unit of the test invocation that owns that child process.
* {#s-ujk1xp <arch} (d) **Unmeasured execution**: each process a test started
  whose execution was not collected, naming the test and the command, and
  each built bundle a test executed without a source map, naming the bundle
  and the test; an empty list says so.
* {#s-ul3cij <m-hcwpy6} When producing a report, the coverage map reads
  current specification and test file contents for proof relationships; it
  does not reuse relationships captured at measurement time.
* {#s-vn5mcf <arch} It writes in the checkout only under `tmp/spec-coverage/`,
  replacing the previous measurement there when a new one completes.
* {#s-vqckkr <m-hcwpy6} The verdict `missing-test` records that the region's
  behaviour is specified and a test is owed; the verdict `unspecified`
  records that no spec states what the region does.
* {#s-vwvdtj <m-hcwpy6} Every `unspecified` region is listed under a heading saying
  it is a finding for the architect, and stays there until a test that
  proves a statement executes it.
* {#s-wnf4e0 <arch} Every runtime invocation maps to its source
  test unit by the test call's source location, independently of its runtime
  title, parameter values, execution order, or scheduling. Each expansion of
  `test.each` or `it.each` maps to the source test unit at the shared call site.
* {#s-xd7yc0 <arch} `npm run spec-coverage -- --report` prints the full report
  from the last completed measurement without running any suite.
* {#s-xk9tq1 <arch} There is no verdict that exempts a region from the report,
  and the command never writes the review file.

### Limits

* {#s-xoq4ak <arch} Under measurement, a test that sets no time limit of its own
  runs with six times its suite's ordinary default limit; a test that sets
  its own limit keeps that limit unchanged.
* {#s-y4mlwx <arch} A missing or unreadable review file contributes no classification
  entries to the report.
* {#s-ybkabd <arch} When a configured Jest transformer exposes `getCacheKeyAsync`,
  the measurement uses the key returned by that asynchronous entry point as the
  ordinary Jest run does.
* {#s-ynbwjj <arch} The full map is persisted as one JSON file under
  `tmp/spec-coverage/`.
* {#s-yu6zbr <arch} A completed measurement records whether the working tree was dirty.
* {#s-yvjexk <arch} A `commands_before` command runs through a shell with the
  project root as its working directory, and succeeds only when its process
  exits with status 0.

* {#s-h6r2q8 <arch} Coverage from the recorder and files outside the configured
  source scope does not establish test-unit evidence. In-scope source
  execution without invocation-scoped hits remains file-level evidence; it
  does not establish that a particular test unit executed the source.
* {#s-j7p4xk <arch} A start-to-completion coverage delta may include unrelated
  asynchronous work and therefore cannot establish test-unit evidence. Only
  invocation-scoped hits may assign source execution to a test unit, for both
  serial and concurrent invocations.
* {#s-gclnw5 <m-46145b} For an identified recorder module, the coverage transform
  leaves Istanbul counter updates unchanged as well as omitting recorder-hook
  calls, so the recorder's counter function cannot call itself recursively.
* {#s-dzi65l <m-46145b} When a transform input path does not identify the recorder,
  exact source-content equality identifies the recorder before any coverage
  counter rewrite is applied.
* {#s-wtgc88 <m-46145b} If a transform has already changed the recorder source,
  Concord identifies it by both its recorder-hook key and asynchronous-local
  storage marker before rewriting coverage counters.
* {#s-tg8b3e <m-k8p3qv} Incremental coverage reuses a prior per-test record only when the test identity, relevant source content, specification and relationship inputs, module ownership, dependency edges, runner and environment fingerprints, and execution evidence are current.
* {#s-uh9c4f <m-k8p3qv} Incremental coverage includes tests affected through transitive static dependencies and recorded runtime execution, and preserves the distinction between unit and integration tests.
* {#s-vi0d5g <m-k8p3qv} A changed or added source region is included in an incremental coverage result only after the affected tests have measured it; a deleted file or test removes its obsolete records from the newly completed measurement.
* {#s-wj1e6h <m-k8p3qv} If any required coverage record, test result, current source identity, relationship, or dependency is missing or stale, incremental coverage expands the test set or performs a full measurement and reports that fallback.
* {#s-xk2f7i <m-k8p3qv} Incremental coverage reports whether its project view is complete; it never presents a partial measurement as a full coverage pass or uses incomplete data to report that no findings remain.
* {#s-yl3g8j <m-k8p3qv} The incremental coverage report names requested inputs, executed and reused test records, executed and reused source records, invalidation reasons, unresolved dependencies, fallback behavior, measurement revision, and wall-clock duration.
* {#s-zm4h9k <m-k8p3qv} A failed or interrupted incremental coverage run does not replace the last completed full or incremental measurement.
* {#s-r8c2mw <m-z7q4c2} Per-test reuse fingerprints contain only that test's stable identity, test payload, transitive source and configuration dependencies, linked specification and implementation records, module ownership, runner inputs, environment, and execution evidence; unrelated markers and links are excluded.
* {#s-e4v7qa <m-z7q4c2} A new or changed motive or specification invalidates only test records reached through its current or previous indexed derivation and implementation relationships; a change with no path to a test does not invalidate that test's runtime coverage record.
* {#s-h5k9dz <m-z7q4c2} A successful Concord mutation adds its changed artifacts and files to the dirty worklist while preserving completed per-test coverage records for unaffected tests; the next incremental measurement reuses records whose individual fingerprints remain current.
* {#s-zeehq9 <m-cmxlc7,m-fna28a} A parser or environment checkpoint fingerprint change does not discard all coverage records by itself; Concord revalidates parser-derived mapping evidence and suite-specific execution inputs, then reuses only records whose individual test, source, attribution, dependency, environment, and resolved-tool evidence remains current.
