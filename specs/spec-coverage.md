# Spec Coverage Map

Statement ids: complete

## Purpose

Measure which source lines each test executes and join that with the tests'
statement links, so every source line names the statements that depend on it
and every line no statement depends on is surfaced for a person to classify.

The question the ruling below answered was this proposal: "generate the map
from the tests. Run each test with coverage on and record which lines of code
it executes. Each test already says which statements it checks, so every line
of code gets 'these statements depend on me' for free. It can't drift, because
it's measured, not written. It handles rules that are spread across modules,
because a test exercises all the code involved. It answers the questions
above: code no test reaches shows up as unexercised, and a reworded statement
shows exactly which lines its tests touch."



## API

* {#s-toq51s <m-hcwpy6@a59d7de} `npm run spec-coverage` at the repo root measures, then
  prints the full report (The report, below), and exits 0 when the
  measurement completed.
* {#s-xd7yc0 <arch} `npm run spec-coverage -- --report` prints the full report
  from the last completed measurement without running any suite.
* {#s-q18fnp <m-hcwpy6@a59d7de} `npm run spec-coverage -- --sid <id>` prints, from the last
  completed measurement, the source regions the tests proving that
  statement execute (Statement impact, below).
* {#s-sy3erx <arch} `npm run spec-coverage -- --file <path>` prints, from the last
  completed measurement, every region of that source file with its
  attribution (The map, below).
* {#s-qmobm8 <arch} With `--report`, `--sid` or `--file` and no completed
  measurement under the output directory, the command says so on stderr,
  prints nothing on stdout and exits non-zero.
* {#s-aw1u7o <arch} No other command runs it: `npm test`, its `pretest`, the web
  suite run and `concord diagnostics` never invoke it.
* {#s-tn2pd8 <m-84wkyp@31d83f9} A coverage run whose `runner` is `bash` runs the Bash test scripts
  found under its configured directory, each as one test unit represented by
  its project-relative test path. A run with no `runner` keeps the existing
  Jest behavior.

## Observable Behaviour

### Measurement

* {#s-yvjexk <arch} A `commands_before` command runs through a shell with the
  project root as its working directory, and succeeds only when its process
  exits with status 0.

* {#s-qpkoc3 <m-hcwpy6@a59d7de} Each Jest run in a measurement uses the suite's
  ordinary test files, preconditions, worker count and test-concurrency
  settings, with code coverage collected, except the default time limit of a
  test.
* {#s-q0tjx6 <arch} When a configured Jest transformer exposes `processAsync`,
  the measurement uses that asynchronous processing entry point as the ordinary
  Jest run does.
* {#s-ybkabd <arch} When a configured Jest transformer exposes `getCacheKeyAsync`,
  the measurement uses the key returned by that asynchronous entry point as the
  ordinary Jest run does.
* {#s-qxdm0w <arch} A Jest suite reads its configuration from `jest.config.js` when
  that file exists; otherwise it uses the `jest` property of `package.json`,
  or an empty configuration when neither supplies one.
* {#s-t0k0n2 <arch} A suite record without an unmeasured-execution list contributes
  no unmeasured executions to the measurement.
* {#s-xoq4ak <arch} Under measurement, a test that sets no time limit of its own
  runs with six times its suite's ordinary default limit; a test that sets
  its own limit keeps that limit unchanged.
* {#s-446dq0 <arch} A source line executed during an in-process `test` or `it`
  invocation is attributed to that invocation's source test unit, including
  when other tests execute concurrently.
* {#s-u7iaqo <arch} Coverage reported from a child process is attributed to the
  source test unit of the test invocation that owns that child process.
* {#s-tinzvo <arch} A line executed while a file loads or in a hook, outside any one
  test, is attributed to every test in that file.
  {#s-wnf4e0 <arch} Every runtime invocation maps to its source
  test unit by the test call's source location, independently of its runtime
  title, parameter values, execution order, or scheduling. Each expansion of
  `test.each` or `it.each` maps to the source test unit at the shared call site.
* {#s-r6304g <m-c7c59d@6885d52} When a source test unit has a valid identity, its per-test coverage record uses its stable `#ut-` or `#it-` tag, preserving the test kind across runs and source-line changes.
* {#s-sb9jpz <arch} If a runtime test invocation cannot be resolved to exactly one
  source test unit, the run is incomplete: the command names the suite and
  invocation on stderr, keeps the previous completed measurement and exits
  non-zero.
* {#s-ztq1ar <arch} Execution solely in the coverage recorder or in files
  outside the configured source scope, including test files, does not make an
  identified invocation incomplete. Recorder-only lines contribute to
  aggregate test-file coverage. Any other source execution without per-test
  hits makes the measurement incomplete.
* {#s-exgipl <m-hcwpy6@a59d7de} A source line executed by a process a test
  starts, or by any process that process starts in turn, is attributed as
  if the test's own process had executed it: to the test running when the
  first such process was started, or to every test in the file when it was
  started outside any one test.
* {#s-ddknwk <arch} A process a test starts whose execution the measurement
  cannot collect is listed under Unmeasured execution (The report, below)
  with the test and the command it ran. {#s-i5esri <arch} That includes at least
  every process started with an environment that does not carry the
  measurement's own settings onward, and every Node.js process that exited
  without its execution having been collected.
* {#s-kmo08a <arch} If neither source instrumenter can parse a source file, the measurement records no executable statement positions for that file.
* {#s-ifdflw <arch} If the measurement cannot rewrite a spawned process's arguments to carry its collection settings, it starts the process with the original arguments; if it collects no execution, the process appears under Unmeasured execution.
* {#s-bfp0se <arch} When the wrapped Jest environment defines `handleTestEvent`, the measurement forwards each event to it as well as to its own event handler.
* {#s-1lktaq <arch} A test environment name that resolves neither as `jest-environment-<name>` nor as `<name>` is passed to Jest unchanged.
* {#s-3afft9 <arch} A V8 coverage entry with a malformed file URL or a valid
  file URL whose source file is unavailable when collected is skipped; it
  contributes no source execution to the measurement.
* {#s-2hdwqq <arch} A V8 dump without a `result` array contributes no executed
  source lines.
* {#s-glhene <arch} A V8 script entry without a `functions` array contributes no
  executed source lines.
* {#s-l8hvhd <arch} For each source statement, coverage uses the execution count of
  its innermost containing V8 function range; a statement with no containing
  range has count zero.
* {#s-ficxlp <arch} A completed measurement records whether its granularity is
  `file` or `test`.
* {#s-coz6kt <arch} Every command output that presents a completed measurement states
  whether that measurement used `file` or `test` granularity.
* {#s-hs8u5y <arch} At `file` granularity, a source line executed during a test-file
  run is attributed to every test unit in that file.
* {#s-pmq9t1 <arch} The source in scope is every JavaScript source file under
  the project's declared coverage source directories, excluding test files,
  `node_modules` and build output. {#s-29p08w <arch} An extensionless file in scope
  is JavaScript when it is executable and begins with a Node.js shebang.
* {#s-ii54an <arch} Every source file in scope appears in the measurement,
  even when no test loads. {#s-nxes74 <arch} An in-scope source file that no test loads has all its
  executable lines recorded as uncovered.
* {#s-m3tqg6 <arch} Source line numbers shown in coverage output use the
  original source file's numbering, regardless of transformations applied
  to load the file.
* {#s-poh5ca <arch} A Jest transformer that changes source line positions supplies
  a source map from transformed lines to the source file. If the measurement
  cannot map transformed lines to source lines, it names the suite on stderr,
  keeps the previous completed measurement and exits non-zero.
  {#s-u50lci <arch} A valid source-map entry for an executed generated source
  location identifies the original source file. {#s-azai1i <arch} The measurement attributes execution to the mapped executable
  source line even when the source-map column differs from a recorded
  statement-start column.
* {#s-igoasz <arch} A line executed in a built bundle is attributed to the source
  line the bundle's source map maps it to, so a source file reached only
  through a bundle is credited to the tests that executed the bundle.
  {#s-2c5too <arch} When a test executes a built bundle that has no source map,
  none of the bundle's execution is attributed to any source file, and the
  bundle is listed under Unmeasured execution with the test that executed
  it.
* {#s-itmj4d <arch} A completed measurement records the git revision.
* {#s-yu6zbr <arch} A completed measurement records whether the working tree was dirty.
* {#s-gk5w7x <arch} A completed measurement records the time it was taken.
* {#s-awzsyv <arch} A completed measurement records each suite's passed, failed
  and skipped test counts.
* {#s-vhve0l <arch} If any test fails, the run is
  incomplete: the command reports that suite's passed, failed and skipped
  counts, keeps the previous completed measurement, and exits non-zero. Lines
  executed by passing or failing tests may be collected during the run, but a
  run with failures does not replace the completed measurement.
* {#s-2bk6kc <arch} The measurement records a content hash for every test file run.
* {#s-mrpnyc <arch probe} A completed Jest measurement contains per-test
  coverage records for its configured suite.
* {#s-c0jwlj <arch} When a report is produced, its source-region execution
  attribution reflects the per-test coverage records in the last completed
  measurement.
* {#s-9prjr2 <arch} When a suite fails to start, is interrupted, or cannot
  produce complete execution records, the command names the suite and reason
  on stderr, keeps the previous completed measurement and exits non-zero.
* {#s-1cabsl <m-84wkyp@31d83f9} A Bash coverage run executes each discovered test script with
  Bash execution tracing enabled and attributes every traced source line in
  the declared source scope to that script's test unit. It records failing
  scripts as failed tests and continues through the remaining scripts.
* {#s-qqyciz <arch} Bash coverage includes each Bash command line in the source
  scope, including command lines that no test executes, so the report can show
  unexecuted Bash code. Lines that contain only comments, blank space, or shell
  syntax with no command are not executable lines.
* {#s-k3nfhj <arch} Bash source files in scope are `.sh` and `.bash` files and
  executable extensionless files with a Bash shebang.
* {#s-q7pnuf <arch} Bash test files and files under ignored directories are excluded
  from Bash source scope.
* {#s-ghfwp5 <arch} A Bash coverage run with no matching test scripts is incomplete;
  the command names the run on stderr, keeps the previous completed
  measurement and exits non-zero.

### What it writes

* {#s-vn5mcf <arch} It writes in the checkout only under `tmp/spec-coverage/`,
  replacing the previous measurement there when a new one completes.
* {#s-dokd3g <arch} It never writes `data/`, `specs/`, `implementation_notes/`,
  `src/`, any test file, any `package.json`, any jest configuration, or the
  review file (Classification, below). {#s-bi8reu <arch} It runs each suite with
  that suite's own setup files and guards unchanged.

### The map

* {#s-jgxw8n <m-hcwpy6@a59d7de} The coverage map attributes a test to a statement
  only when `concord diagnostics` reports that test as proving the statement.
* {#s-ul3cij <m-hcwpy6@a59d7de} When producing a report, the coverage map reads
  current specification and test file contents for proof relationships; it
  does not reuse relationships captured at measurement time.
* {#s-e31j3s <m-hcwpy6@a59d7de} For each source file the map gives regions: maximal runs of
  executable lines whose executing tests are the same set, blank and comment
  lines inside a run not breaking it. {#s-2ievqg <arch} Each region gives its file,
  first and last line, the tests that execute it, the statements those tests
  prove, and the owner specs of those tests.
* {#s-4ppmq1 <arch} The full map's JSON data contains, per region, the fields
  above, with the measurement's granularity, revision and time.
* {#s-ynbwjj <arch} The full map is persisted as one JSON file under
  `tmp/spec-coverage/`.
* {#s-5d2c66 <arch} When a source or test file's current contents differ from
  the contents measured, every output that names that file or a region
  attributed to a test in that file says its measurement is stale.

### The report

* {#s-6qaxu0 <m-hcwpy6@a59d7de} The report opens with the measurement's granularity,
  revision, time, dirty flag and suite counts, then four lists.
* {#s-3dd31f <m-hcwpy6@a59d7de} (a) **Uncovered**: each region executed by no test, naming
  the file and line range, grouped by its classification: unclassified
  first, then `missing-test`, then `unspecified`.
* {#s-f728ge <m-hcwpy6@a59d7de} (b) **Covered but unspecified**: each region executed by
  at least one test and only by tests that prove no statement, naming the file,
  the line range, those tests and their owner specs.
* {#s-pbndjp <arch} A region appears in **Uncovered** only when no test executes it;
  a region executed by one or more tests that prove no statement appears in
  **Covered but unspecified**, not in **Uncovered**.
* {#s-k46usp <arch} (c) **Review file problems**: each malformed review entry
  (Classification, below).
  {#s-h9g0we <arch} Each stale review entry appears under **Review file problems**.
  {#s-kgz2ns <arch} Each discharged review entry appears under **Review file problems**.
* {#s-ujk1xp <arch} (d) **Unmeasured execution**: each process a test started
  whose execution was not collected, naming the test and the command, and
  each built bundle a test executed without a source map, naming the bundle
  and the test; an empty list says so.
* {#s-g4fddq <arch} The report exits 0 whatever the lists hold.

### Statement impact

* {#s-g34sjl <m-hcwpy6@a59d7de} `--sid <id>` prints the statement's spec and line, the
  tests that prove it, and every region those tests execute, each with its
  file and line range. {#s-a15jla <arch} For a root it does the same over the tests
  proving any statement beneath it through any number of conclusions.
* {#s-0295lu <arch} For a statement no test proves it says so and exits 0.
  {#s-lhwdqe <arch} For an id no spec marks, or a duplicate id, it names the
  problem on stderr, prints nothing on stdout and exits non-zero.

### Classification

* {#s-kp5fav <m-hcwpy6@a59d7de} A person or an architect classifies an uncovered region by
  an entry in the committed review file `spec-coverage-review.md` at the repo
  root, so the question is not asked again on the next run.
* {#s-8ixmxa <arch} An entry is a bullet line `* <path>:<first>-<last> <hash>
  <verdict> — <reason>`: the source path from the repo root, the line range,
  the hash of the region's text (seven lowercase hexadecimal characters,
  computed as a statement's hash in `specs/spec-map.md`, The text hash), the
  verdict `missing-test` or `unspecified`, and a non-empty reason.
  {#s-m0ujxb <arch} Any other line in the file is ignored; a bullet line opening
  with a path and a line range that does not follow the form is malformed.
* {#s-vqckkr <m-hcwpy6@a59d7de} The verdict `missing-test` records that the region's
  behaviour is specified and a test is owed; the verdict `unspecified`
  records that no spec states what the region does.
* {#s-4ne8xs <m-hcwpy6@a59d7de} A classification never removes a region from the report:
  a classified region is listed under its verdict, with the entry's reason,
  every run until a test executes it.
* {#s-vwvdtj <m-hcwpy6@a59d7de} Every `unspecified` region is listed under a heading saying
  it is a finding for the architect, and stays there until a test that
  proves a statement executes it.
* {#s-ba6b5c <arch} An entry applies to the region whose text hashes to its
  recorded hash, at its recorded range or, when the code has moved, at the
  range in the same file where that text now lies. {#s-jr9fxe <arch} An entry
  whose text is found nowhere in its file, or whose range matches no measured
  source region, is stale.
* {#s-2ggdsa <arch} An entry whose region a test now executes is discharged and
  is listed as removable.
* {#s-xk9tq1 <arch} There is no verdict that exempts a region from the report,
  and the command never writes the review file.

### Limits

* {#s-bbd75g <arch} A measurement has no time limit; queries and `--report` run
  no suite and read only the last measurement, the specs and the test files.

## Dependencies

* `concord diagnostics` (`specs/spec-map.md`): which statements each test
  proves and its owner specs.
* The jest runs, the commands before them, the source in scope and the
  review file the project declares (`specs/concord-process.md`, The
  settings file, and What varies by project).

## Error Handling

* {#s-y4mlwx <arch} A missing or unreadable review file contributes no classification
  entries to the report.
* {#s-pywwqh <arch} The report says the review file is absent when it is missing or
  unreadable.
* {#s-kmdwax <arch} A `--file` path outside the source in scope is named on
  stderr with nothing on stdout and a non-zero exit.
* {#s-m9434k <arch} A `--file` path inside the source in scope that the last
  measurement does not hold (a file added since) is named with the words
  `not in the last measurement`.
* {#s-nk7r14 <arch} An argument the command does not recognise prints a usage line
  on stderr, runs nothing, and exits 2.
