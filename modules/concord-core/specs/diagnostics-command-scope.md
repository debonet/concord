# Diagnostics command scope

Statement ids: complete

## Purpose

Define the diagnostic command's whole-project and per-spec run behavior.

## API

* {#p-fenc02 >specs/command-architecture.md} Canonical command ownership and option boundaries.

## Observable Behaviour

* {#s-cov7pg <arch} With no argument it reports (18) over the whole tree
  and exits 0. 
* {#s-vcpu9h <arch} With a spec path it reports (18) for that spec
  and exits non-zero when it holds an entry, whether or not the spec is
  complete.
* {#s-9ab4xw <arch} With a spec path, (13) reports malformed root lists and inclusions whose marker is in that spec.
* {#s-k3m72a <arch} With a spec path, (15) reports architect-root markers in that spec.
* {#s-p6t1zy <arch} With a spec path, (17) reports unstamped root references in that spec.
* {#s-8fq5cn <arch} With a spec path, (14) reports roots in that spec and roots of conclusions derived from its statements, wherever those roots are recorded.
* {#s-7x4m2q <arch} With a spec path, (16) reports stale root references carried by markers in that spec.
* {#s-3n9b5v <arch} With a spec path, (16) reports stale references in other specs that name statements in the selected spec.
* {#s-ebe9ee <arch} `concord diagnostics` reports the counts of `#ut-` unit tests, `#it-` integration tests, and unresolved legacy `#t-` test units, plus integration test units spanning more than one module.

## Dependencies

* `specs/command-architecture.md` defines diagnostics command ownership.
* `specs/diagnostic-rendering.md` defines how rendered sections enter the report.

* {#s-3pkw1n <arch} **The ownership lists.** The command reports (3) each
  test file with no file-level owner line, naming the file; and (4) each
  owner line that does not resolve, naming the file, the line number and
  the text: one naming a path that is not an existing file under any of the
  project's spec directories, one not in the `// @spec <project-relative-spec-path>.md`
  form, or one
  misplaced. With no argument it reports both over the whole tree and
  exits 0. With a spec path it reports (3) and (4) over the test files
  that name that spec in an owner line, file-level or block-level, or
  hold a proof region naming one of its statements (that spec's test
  files), and exits non-zero when (4) holds an entry in one of those
  files, whichever spec that entry names;
  (3) alone does not change the exit code. Entries in other files are
  neither reported nor counted. So a split or rename that retires a spec
  path leaves every owner line naming it in (4) until it is re-aimed at
  one of the specs that replaced it.

## Statement ids

