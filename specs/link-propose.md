# Concord: link proposals

Statement ids: complete

## Purpose

Propose, for each statement that no implementation file names, the
implementation files most likely to implement it, ranked from evidence the
project already holds, so that an agent confirms each link instead of
searching for it; then write the links the agent confirmed into those
files' headers.

## His words


## Terms

* {#d-tz4mi7 <arch} **Unlinked statement** — a statement that `diagnostics` lists in
  (31) (`specs/relationship-analysis.md`, The three-way map): no resolving `@implements`
  reference names it.
* {#d-m6gj2e <arch} **Candidate** — an implementation file proposed as
  implementing an unlinked statement, with its score and the evidence for it.
* {#d-mrr2kl <arch} **Proving tests** — of a statement, the tests that prove it
  or a part of it through a resolving `@proves` link, as the relationship index reads
  them; of a root, the proving tests of every statement beneath it through
  any number of conclusions. Guard lines make no test a proving test.
* {#d-0gx0b7 <arch} **Confirm file** — a text file in the proposal format whose
  verdicts a caller has set, read by `--apply`.

## API

* {#s-58lkl7 <m-l5wmu2,arch} **The command.** `concord migrate link-propose` is the canonical Concord
  command, dispatched to `bin/link-propose` of the Concord project, run from an
  adopting project's root and acting on that project as every Concord
  command does (`specs/concord-process.md`, Where Concord lives). `concord link-propose` remains a compatibility alias.
* {#s-39kb2j <m-l5wmu2,arch} **Proposals.** `link-propose` with no argument
  prints the candidates of every unlinked statement in the project, and
  `link-propose <spec path>` those of the unlinked statements of that spec,
  in the proposal format (The proposal format, below), and exits 0.
* {#s-tlgm8e <arch} **One file.** `link-propose --file <path>` prints, in the
  proposal format, every unlinked statement of the project for which the
  implementation file at that project-relative path is a candidate,
  whatever its rank, with
  that file as its only candidate line, and exits 0.
* {#s-ms5aa9 <arch} **Explicit limit.** `--top <n>`, given with either proposal
  form, prints at most `<n>` candidates per statement.
* {#s-l8ny53 <arch} **Default limit.** Without `--top`, a proposal prints at most
  5 candidates per statement.
* {#s-5eou7w <m-l5wmu2,arch} **Applying.** `link-propose --apply <confirm file>`
  writes the references the confirm file's `y` lines confirm (Applying,
  below).
* {#s-vmwsli <arch,m-6pxcni} **Test-unit references.**
  `link-propose --tested-by` adds missing stable test-unit references
  (Test-unit references, below) to implementation source regions, and
  `link-propose --tested-by <spec path>` limits them to regions implementing
  statements from that spec.
* {#s-wr76ai <arch} **Evaluation.** `link-propose --evaluate`, or with a spec
  path, measures how well the proposals recover the links a project already
  has (Evaluation, below).
* {#s-xtahx4 <arch} **Usage.** A run given an argument it does not recognise, a
  second spec path, a spec path beside `--file` or `--apply`, `--top` beside
  any form but the two proposal forms, `--top` with no positive integer
  after it, or `--file` or `--apply` with no path after it, maps nothing,
  prints its usage line to stderr and exits 2.

## Candidates and evidence

* {#s-2e67f1 <m-x6ducn} **Which statements.** The statements a proposal run covers
  are exactly those that `diagnostics`, run on the same tree with the same spec
  path or none, lists in (31).
* {#s-8f0ac6 <m-x6ducn} **Which files.** A candidate is always an implementation
  file as the relationship index reads one (`specs/relationship-index.md`, The three-way map);
  {#s-g1tzs3 <arch} an implementation file with no evidence for a statement is
  never its candidate.
* {#s-b1ftta <arch} **Executed-file evidence.** A proving test contributes
  execution evidence for a candidate file only when the last completed
  `spec-coverage` measurement records at least one executed line in that file
  for the test.
* {#s-qy3hrx <arch} **Execution count.** Evidence `executes=<n>` counts the distinct
  proving test files whose measured execution includes at least one line of
  the candidate file.
  {#s-i4ogyf <arch} With no completed measurement, or one the command cannot
  read as a valid measurement, no candidate carries `executes`, and the run
  still completes.
  {#s-aj3ymw <arch} A file whose current contents differ from the contents
  measured carries no `executes` evidence.
* {#s-ozip2w <arch} **Loads.** Evidence `loads=<n>`: `<n>` test files holding a
  proving test of the statement load the file directly.
  {#s-kb99wj <arch} A JavaScript or TypeScript file loads another through a
  `require` call or a dynamic `import` whose argument is one string literal,
  an `import` declaration, or an `export … from` declaration. The specifier
  is resolved from the loading file using Node's `require` resolution for a
  `require` call and Node's `import` resolution for an import or export; a
  package name is included when it resolves to a file inside the project.
  {#s-ebmvdj <arch} Files of other languages load nothing.
* {#s-2e76bt <arch} **Reaches.** Evidence `reaches=<n>`: `<n>` test files
  holding a proving test of the statement, and not counted in its `loads`,
  load the file through a chain of two or more loads, the chain passing
  through any JavaScript or TypeScript file of the project outside its
  ignored directories, test helpers included.
* {#s-epo23m <arch} **Path match.** A test file mentions a candidate when it holds a
  string literal naming the candidate's project-relative path or a suffix of
  that path that no other implementation file in the project shares.
* {#s-4j3efn <arch} **Mention count.** Evidence `mentions=<n>` counts each test file
  with at least one proving test of the statement at most once, when a literal
  in that file matches the candidate path.
* {#s-055024 <m-x6ducn} **Names and defines.** The statement's distinctive terms
  are those `concord query --candidates` reads (`specs/command-architecture.md`, Canonical command ownership).
  Evidence `defines=<terms>` names the terms that are identifiers the file
  declares, in a JavaScript or TypeScript file; {#s-x28dlo <arch} evidence
  `names=<terms>` names the other terms found verbatim in the file's text
  outside its comments.
* {#s-nx74d5 <arch} **Sibling count.** For a candidate implementation file and a
  statement, its sibling count is the number of other statements under the
  same heading of the same spec for which that file holds a resolving
  `@implements` reference.
* {#s-a92xug <arch} **Sibling evidence.** When a candidate's evidence includes
  `sibling=<n>`, `<n>` equals that file's sibling count for the statement.
* {#s-kbxici <arch} **Stale references.** Evidence `stale=<hash>`: the file
  holds an `@implements` reference naming the statement with the recorded
  hash `<hash>`, which differs from its current hash.
  {#s-qzz9rq <arch} A file carrying `stale` is always a candidate and ranks
  first among the statement's candidates.

## Ranking

* {#s-qhnsu3 <arch} **Score.** Each candidate has a score from 0 to 1, printed
  with two decimals; a statement's candidates are printed highest score
  first, ties by path.
* {#s-qzbfo6 <arch} **Determinism.** Two proposal runs over the same tree and the
  same measurement print the same output.
* {#s-2f5c83 <arch} **More evidence never hurts.** Of two candidates whose
  evidence is the same but for one item that only the first carries, the
  first scores at least as high.
* {#s-09fs47 <arch} **Evidence spread.** For a candidate supported only by `loads`,
  `reaches` or `executes`, its specificity reflects the number of distinct
  implementation files loaded, reached or executed by the test files that
  provide that evidence.
* {#s-9ttbgh <arch} **Specificity ranking.** When two candidates have equal counts
  and only `loads`, `reaches` or `executes` evidence, the candidate with the
  smaller evidence spread scores higher.
* {#s-kuxzw7 <arch} **Shared files weigh less.** Of two candidates whose only
  evidence is `loads`, `reaches` or `executes` of equal counts, the one that
  the proving tests of fewer statements of the whole project load, reach or
  execute scores higher.
* {#s-wn8kvy <arch} **Direct over indirect.** A candidate whose evidence is
  `loads=<n>` scores higher than one whose evidence is `reaches=<n>` from
  test files of the same specificity; {#s-3iaiek <arch} a term in `defines`
  weighs more than the same term in `names`.

## The proposal format

* {#s-f19xqa <arch} **Lines.** The proposal format is plain text, one item per
  line: a context line opens with `#`; a candidate line is a verdict, the
  statement's bare `s-` id, its current hash as separate `hash=<hash>` evidence
  metadata, the candidate's project-relative path, its score and its evidence
  items, separated by single spaces.
  {#s-1ihvga <arch} A proposal run prints every candidate line with the verdict
  `?`, meaning unconfirmed.
* {#s-lnre2x <arch} **First line.** A proposal run's first line is a context
  line naming the coverage measurement it read, with its granularity and
  revision, or saying it read none.
* {#s-2m8vjr <arch} **One statement.** For each statement, in spec path order
  and then line order, it prints a context line giving the bare `s-` id,
  `hash=<current hash>` as separate evidence metadata, the spec and line, and
  the statement's whole normalised text,
  {#s-ibre86 <arch} with the word `untested` when the statement has no proving
  tests and `none` when it has no candidate, {#s-ae8jdy <arch} then its
  candidate lines.
* {#s-577ckm <arch} **Last line.** Its last line is a context line
  `# Proposals: <n> statements, <k> with candidates, <m> without`.
* {#s-gbgn3f <arch} **Round trip.** A proposal run's output, read as a confirm
  file, is well formed, so a caller redirects it to a file, sets verdicts
  and passes that file to `--apply`.
* {#s-fbr7pr <arch} **Paths with spaces.** An implementation file whose path
  holds whitespace is never a candidate.
* {#s-1harch <arch} Each implementation file whose path holds whitespace is named
  once on stderr.

An example of a proposal run's output:

```
# coverage: test granularity, revision 7aa1799
# s-k3p9qa hash=1a2b3c4 specs/buffer.md:42 A closing buffer saves its text.
? s-k3p9qa hash=1a2b3c4 src/buffer/save.js 0.84 executes=3 loads=2 defines=fSave
? s-k3p9qa hash=1a2b3c4 src/buffer/index.js 0.31 reaches=2
# s-q8z0vv hash=9f8e7d6 specs/buffer.md:57 untested none A buffer's title ...
# Proposals: 2 statements, 1 with candidates, 1 without
```

## Confirming

* {#s-q2lggv <arch} **Verdicts.** In a confirm file a line's verdict is `y`, the
  caller confirms that the file implements the statement; `n`, the caller
  rejects it; or `?`, not yet judged.
  {#s-ck7s5x <arch} Only a `y` line causes a write; `n` and `?` lines cause
  none.
* {#s-u6bn4k <arch} **Form.** A confirm file's blank lines and lines opening
  with `#` are ignored; every other line is a verdict, one or more spaces,
  a bare `s-` id, one or more spaces, `hash=<hash>` evidence metadata, one or
  more spaces and a path, optionally followed by whitespace and any text,
  which `--apply` ignores.
  {#s-gj3tfl <arch} A caller may add a `y` line for a file no proposal named; it
  is applied as a proposed one is.
* {#s-kx8ajy <arch} **A malformed file writes nothing.** A confirm file holding a
  line in no form above makes `--apply` write nothing, name each such line
  on stderr with its line number, and exit 1.

## Applying

* {#s-pzjwup <arch} **Refused lines.** `--apply` prints each refused `y` line to
  stdout with its line number and the reason.
  {#s-xhlwiw <arch} `--apply` refuses a `y` line when its id matches no marked line
  or matches more than one marked line.
  {#s-l3ebxd <arch} `--apply` refuses a `y` line when its id names a line whose type
  is not `s`.
  {#s-0riyhq <arch} `--apply` refuses a `y` line when its recorded hash differs from
  the statement's current hash, reporting the reason `stale proposal`.
  {#s-i97tx5 <arch} `--apply` refuses a `y` line when its path names no
  implementation file of the project.
  {#s-pyr21s <arch} A refused line causes no write, and the other `y` lines are
  applied.
* {#s-yua8vz <arch} **Writing a confirmed link.** For each `y` line it does not
  refuse, when the file already holds a resolving `@implements` reference
  for the id it writes nothing; {#s-b5n1yc <arch} when the file holds a
  legacy hash-qualified `@implements` reference for that id, it leaves that
  reference unchanged; {#s-4qpv8c <arch} otherwise it adds an
  `@implements <id>` reference using the statement's bare stable id.
* {#s-cgc0vb <arch} A `y` line repeated in one confirm file is applied once.
* {#s-cba223 <m-x6ducn} **Where an implementation line goes.** Each `@implements`
  line it adds is a directive comment of the file's language reading, sits in
  the file's header, and is read by the relationship index after the run as a resolving
  reference of that file.
  {#s-e77a44 <m-x6ducn} Each `@tested-by` line it adds is a directive comment of the
  file's language reading in a source group that owns only the measured
  executable region it names; the relationship index reads it after the run as a resolving
  test-unit reference for that region.
  {#s-6bjsoh <arch} When source-group rules can represent exactly the executable
  lines the unit is measured to execute, the command writes the test-unit
  reference normally.
  {#s-ilzqd7 <arch} The command never writes a group that claims an executable line
  the unit did not execute.
  {#s-bt0p38 <arch} If source-group rules cannot represent the measured region
  exactly, the command leaves the source unchanged and reports the skipped
  candidate and reason.
  {#s-68w9rn <arch} Added `@implements` lines sit directly
  after the last implementation, test-unit or hand-check reference already
  in the header, or, when the header holds none, at the header's start;
  {#s-mfht72 <arch} A first line that opens `#!` stays first.
  {#s-97oh4r <arch} A file whose language allows no header line before a
  construct that must stay first, as a CSS `@charset` rule, is not written,
  and its `y` lines are refused with the reason `no header place`.
* {#s-mk2wj9 <arch} **Nothing else changes.** A file it writes differs from the
  file it read only by the lines it added.
* {#s-d8a5fe <m-x6ducn} **Every added reference resolves.** When a line it would
  add to a file would not be read by the relationship index as a resolving reference, it
  leaves that file as it found it and refuses the file's `y` lines with the
  reason `would not resolve`.
* {#s-b2wi6l <arch} **Another writer.** When a file's contents on disk change
  between the run reading it and writing it, the run leaves the file as the
  other writer left it and refuses its `y` lines with the reason
  `changed during run`.
* {#s-i3n7xx <arch,m-6pxcni} **Test-unit references after a write.** Every file
  `--apply` writes also gains any missing stable test-unit references
  supported by the latest valid coverage measurement (Test-unit references,
  below). Without such a measurement, `--apply` writes its confirmed
  implementation references and adds no test-unit references.
* {#s-7rz4pu <arch} **Its output.** It prints one line per change,
  `<path>:<line>  + @implements <id>` or
  `<path>:<line>  + @tested-by #ut-xxxxxx`, `<line>` the changed line's
  number in the file after the run. A skipped candidate is printed as
  `<path>:<line>  skipped @tested-by #ut-xxxxxx  cannot express measured region
  without widening`; then it prints
  `Applied: <a> added, <r> re-stamped, <t> tested-by, <s> skipped, <f> refused`.
* {#s-3smw7c <arch} **Exit.** It exits 0 when it refused no line, and 1
  otherwise.

## Test-unit references

* {#s-rzukyl <arch,m-6pxcni} **Due test units.** For an implementation source region,
  a due unit test has a stable `#ut-xxxxxx` identity, proves at least one statement
  named by that region's resolving `@implements` references, and the latest
  valid coverage measurement records it executing an executable line in
  that region.
* {#s-6ch142 <arch,m-6pxcni} **Missing references.** A source region's missing test-unit
  references are its due unit tests that no resolving `@tested-by #ut-xxxxxx`
  reference names for the lines the unit executes; the command adds a
  region-scoped reference for each missing unit, placed and checked as
  Applying gives. A region with no due test units receives no reference.
* {#s-aok5ze <arch} A test-unit reference is never inferred from a test-file path,
  a load, a mention or a statement proof without measured execution in the
  source region.
* {#s-ysdk89 <arch} `--tested-by` produces no refused lines and exits 0.
* {#s-491kbz <arch} `--tested-by` prints its added test-unit references, skipped
  candidates, and summary using the line forms defined for `--apply` in
  Applying, Its output.

## Evaluation

* {#s-ffxkxt <arch} **What it measures.** `--evaluate` takes every statement
  that holds at least one resolving `@implements` reference, in the project
  or in the given spec, and ranks its candidates as a proposal would if that
  statement's own references were absent, the references of every other
  statement kept, with no limit on candidates.
* {#s-h6zcx6 <arch} **Its output.** It prints, per statement, its id and, for
  each file that implements it, the file's rank among the candidates or
  `missed` when that file is no candidate; {#s-n1ht3r <arch} then the number of
  statements evaluated and, for 1, 3 and 5, the number and percentage of
  them whose every implementing file ranks within that many; and the number
  with a file missed. {#s-gizegg <arch} It exits 0.

## What it never does

* {#s-0m5r6m <m-l5wmu2,arch} **No link unconfirmed.** It never writes an
  `@implements` reference, or changes the hash of one, except for an id
  and file named together in a `y` line of the confirm file it was given.
* {#s-tq6by8 <arch} **Only implementation files.** It writes only
  implementation files, and only under `--apply` and `--tested-by`: never a
  spec, a test file, `concord.json`, the record file or the review file.
* {#s-k5ttgk <arch} **Reads only.** A proposal run, a `--file` run and an
  `--evaluate` run write nothing outside `tmp/link-propose/` at the project
  root.
* {#s-lqs3hw <arch} **Nothing removed.** It never removes a line, and never adds
  or changes a `@checks`, `@proves`, `@guards`, `@spec` or `@follows`
  reference.
* {#s-u56cnv <arch} **No test suite.** It runs no test suite.
* {#s-x0jvzk <arch} It runs no coverage measurement.
* {#s-hydx73 <arch} It runs no `git` command.
* {#s-6901e1 <m-x6ducn} **The checker decides.** Every reference it writes
  is judged by Concord's relationship index and validation policy: the command defines no rule of what
  resolves, what is listed or what refuses a commit.

## Error Handling

* {#s-8qvv6k <arch} A missing or bad `concord.json` exits 2 as for every Concord
  command (`specs/concord-process.md`, The settings file).
* {#s-ner018 <arch} A spec path naming no spec, a `--file` path naming no
  implementation file, and an `--apply` path naming no readable file are
  named on stderr, with nothing on stdout, and exit 2.

## Dependencies

* `specs/relationship-index.md` and `specs/artifact-model.md`: the statements, links, implementation files and
  references this command reads, and the lists (31) and (32) it works down.
* {#s-6cz8na <arch} `LinkWriter` receives the code-reference resolver as a constructor dependency and stores it for resolving source-file references.
* {#s-a97mv3 <arch} `ProjectReading` configures code-reference parsing with the project language reader and implementation-region scope, then exposes a resolver composed with reference resolution and target-id lookup.
* {#s-q6rk4n <arch} `fzWrite` passes the project reading's configured code-reference resolver to `LinkWriter` when applying a link proposal.
* `specs/spec-coverage.md`: the measurement whose executed lines are the
  `executes` evidence.
* `specs/concord-process.md`: where a Concord command runs, the settings
  file and the language readings.
