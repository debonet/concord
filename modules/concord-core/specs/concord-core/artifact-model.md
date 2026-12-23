# Artifact Model

Statement ids: complete


{#s-1fwxnq <arch} A path naming no spec produces no report and exits non-zero.
* {#s-2nx55n <arch} A query naming an id held at more than one marker
  resolves to none of those markers.
* {#s-2vgnq6 <arch,m-cujcht} **Status conflicts.** List (36) reports each statement marked
  `not-yet-implemented` that has a resolving implementation reference, naming
  the spec, statement id and implementing file. With no argument it reports
  (36) over the whole tree; with a spec path it reports (36) for that spec's
  statements. It exits non-zero when (36) holds an entry.
* {#s-3rhim7 <arch} It changes no other
  character of a test file.
* {#s-4iu1qg <m-msemdh,m-0ctk3u} `concord remap` also replaces every `#im-?` placeholder with an eight-character id and writes its marker immediately after that implementation group's complete contiguous directive group, including adjacent `@tested-by` and `@checks` directives. Once `implementation_identity_version: 1` is recorded in `concord.json`, it also assigns persistent nonce-based ids to newly added implementation groups that have no marker; it never recalculates or changes an existing valid id. `concord remap --migrate-implementation-identities` materializes each legacy group's current location-derived id before source movement and records that version. It refuses to migrate if a group has a duplicate, malformed, or ambiguously associated identity, and reports the affected group without changing it.

## Statement roots

* {#s-4y7ukm <arch} **Left by hand.** It leaves as written every implementation
  reference in an implementation file, every guard line and every part
  link naming a statement with no part list, and prints one line for each
  that names a statement this run splits or carries a part label,
  `<file path>:<line>  <id>  by hand`.
* {#s-6gfnun} `--sid <id>`
  prints the spec and line where the id is marked, including its marker
  flags, then one line per
  test-region link and implementation reference naming the id, giving the file,
  the marker line, the owned source line range when applicable, the recorded hash and whether it is stale; when
  none names it, it says so; it exits 0. 

{#s-77c431 <m-9f4e1c} `concord validate` requires every active specification statement to have implementation and unit-test evidence; `not-yet-implemented` statements are visible blocking findings until implemented.

## The three-way map


* {#s-8qhv2d <m-sjwtwk} List (38) reports each discovered `.concord` sidecar that is not read because its target is absent, not a regular file, recognized as a comment-capable implementation file, a test file whose reading supports inline test identity markers, is itself a sidecar, or has a malformed, stale, ambiguous or modifying diff. It names the sidecar and reason. With no argument it reports all such sidecars; a run with a spec path does not report (38).
{#s-95ao2f <arch} It writes nothing, and
  it prints no line for a placeholder or a duplicate id.

* {#s-6c6fce <m-9f4e1c} Every implementation region has a specific stable `#ut-` relationship whose test unit proves the same specification implemented by that region; integration tests do not satisfy this requirement.


* {#s-b21zr4 <arch} It writes nothing, and it lists no
  statement whose links all sit in one suite, however many files they
  span.

### Splitting part lists

* {#s-cbasgi <m-msemdh,m-2id1z1,m-mhakrx,m-qtajns} List (45) reports each missing, malformed, duplicate, multiply-associated, or misplaced persistent `#im-` implementation-group identity, naming the source file or sidecar, marker or directive lines, and affected group. Every entry refuses `concord validate` and directs the user to `concord remap` or `concord remap --migrate-implementation-identities` as applicable.
  
* {#s-dglucu <arch} Replacing a label reference in an inclusion with the id it
  names changes no hash.

* {#s-e287lm}
  With no argument it reports all lists over the whole tree and exits 0.
* {#s-e6bz23 <arch} `--sid <id>` lists each test-implementation group naming the id among the implementation references, giving the file, directive line, owned source range, recorded hash, whether it is stale, and the word `test`.

## Dependencies

* `specs/concord-process.md` — the settings file declaring the suites whose
  test files it reads, and the one command line every adopting project
  runs it by.
* {#s-fsp1a2 <arch} With no argument it reports (30) over the whole tree; with a
  spec path, for guard lines naming that spec's statements wherever they
  sit; (30) never changes the exit code.
* {#s-gy5mqc <arch} With no part list in the specs and no part label in the test
  files it prints nothing, writes nothing and exits 0.

## Guard lines


{#s-ihqgan <arch} `--candidates <id>` reads a statement's distinctive terms from
  its text with its inclusions replaced as for its hash.

* {#s-iwko4c <arch} An invalid part list, a part list on a placeholder, or
  a part list on a marker whose id is duplicated is left as written and
  named on stderr with its spec path, original line number and reason. The
  command exits 1 after processing the other valid lists.
{#s-kzyb2a} For an
  id no spec marks, or a duplicate id, each query form names the problem
  on stderr, prints nothing on stdout and exits non-zero.
{#s-l9g0ah <s-62b8ec} **No name-based inventories.** No run's output holds a
  list or count whose entries are selected by test-name content or naming
  form, including ids no test carries, orphan names, or unlisted kebab-case
  names. A report selected on other grounds may display a test name as its
  label; the name's wording does not affect whether or how often the test
  appears.
* {#s-mp16u6 <arch} `concord query --probes` lists
  every probe statement and the tests that prove it (Probe flags, below).
* {#s-nc5n19 <arch} `--candidates <id>` omits no test for guarding
  the statement.

## Probe flags

{#s-nksahd <arch} It writes nothing.

## Not-yet-implemented statements

* {#s-nktt4y <m-4til6h} **No missing surface is reported.** No list, no exit code
  and no gate entry names a parent for a surface that no statement derived
  from it carries, or names a derived statement for its surface.
* {#s-nudxy0 <arch} (19) never changes the exit code, so a stale link fails
  only the run with the path of the spec whose statement it names.
* {#s-nx9ksh <m-q5zmcy,m-cujp57} **Motive supersession query.** `concord query --supersession
  <m-id>` prints the direct supersession chain beginning at that motive,
  including each motive's path, line and id, and identifies the terminal
  motive as current. An unknown, ambiguous or non-motive id prints a diagnostic
  to standard error, nothing to standard output and exits non-zero. `--sid` and
  `--root` also include a motive's direct `superseded by` and `supersedes`
  relationships; they retain all existing root and conclusion results.
## Derived statements



* {#s-pe5j7a <arch} For each spec assignment, `concord remap` prints
  `<spec path>:<line>  <new id>  <opening words>`. For each test identity
  assignment or legacy-link rewrite, it prints
  `<file path>:<line>  <new id or old target -> new target>`, and exits 0.
{#s-q0jc18 <arch} For each derived statement it writes, `concord migrate --split-parts`
  prints `<spec path>:<line>  <new id>  <parent id>  <label>` on standard output.
* {#s-qsqazd <m-gd4p2n,m-crpm38} List (40) reports each malformed, duplicate, orphaned, multiply-associated, unclassified legacy, or missing test identity marker, naming the test file, declaration line and marker or test-unit name where available. A nonempty (40) refuses the commit gate. With no argument it reports (40) across the project; a spec-path run also reports it for test files owned by that spec.



* {#s-r95w4f <m-sjwtwk} A nonempty (38) refuses the commit gate.
{#s-rn2itq <arch} It replaces each test-implementation
  reference naming a split statement with one reference per label whose
  link lines cover a test it covers, naming that label's derived
  statement, stamped by the same rule. 

* {#s-shy145 <arch} For each line it rewrites, `concord migrate --split-parts` prints
  `<file path>:<line>  <old id> -> <new id>` on standard output.
* {#s-smwwmb <arch} **Legacy test-unit links.** `concord remap` rewrites a
  resolvable `@tested-by <path>#tu-<hash>` reference to the assigned
  `@tested-by #ut-xxxxxx` or `@tested-by #it-xxxxxx` form, retaining its
  directive group and source location. It leaves a stale or ambiguous
  legacy reference unchanged for the checker to report. These source and
  sidecar edits are included in the command's output.
* {#s-taoc14 <arch} **Current test identities.** `concord remap` assigns a
  fresh suffix only to explicit `{#ut-?}` and `{#it-?}` placeholders,
  preserving each prefix and placing the marker at the language reading's
  declared identity location. It never assigns an identity to an unmarked
  test call, and it preserves every existing valid `#ut-` and `#it-` id.


* {#s-tdw4gj <arch,m-6pxcni} With no argument it reports (31), (32), (33) and (36) over the whole tree and exits 0; with a spec path it reports (31) and (36) for that spec's statements, (32) over implementation files naming those statements and (33) for references naming that spec's statements, exiting non-zero on (33) or (36), on (31) when the spec is complete and the statement is not marked `not-yet-implemented`, and on (32) when the implementation file names a statement in a complete spec.
{#s-u2lhta} A spec's tests are the tests whose owners include it. A
  complete spec has three completeness failures beside its unproved
  statements: each statement-shaped block with unmarked text, naming the
  spec, the line and the text's opening words; each placeholder in it,
  naming the spec, the line and its statement's opening words; and each
  of its tests that proves none of its statements, naming the file, the
  line and the test.
* {#s-wcdjwh <m-5err3p} `concord migrate --split-parts` is the canonical form for splitting part lists.
* {#s-wrdbhk} `--candidates <id>`
  ranks the statement's spec's tests that its links do not already
  cover. A test scores 1 for each distinctive term of the statement found,
  verbatim and case-sensitively, in the test's name, an enclosing
  `describe`'s name, or the test's body, the source text of its call.
  The distinctive terms are the contents of each backtick code span and
  each double-quoted span in the statement's text that are three or more
  characters long, each counted once. Tests scoring 0 are omitted; the
  rest print highest score first, ties by file path then line, each with
  its file, line, name, score and the terms it matched; the
  run exits 0, with an empty list when none scores. 

* {#s-zsvqnc <m-97esna} For each (42) entry, `validate` directs the agent to `concord migrate link-refine --next`; for each (43) entry, it directs the agent to `concord migrate test-refine --next`.
* {#s-zybg31 <arch} `--cross-suite` is a query form. It prints each statement
  whose resolving links cover tests in two or more of the three suites
  (the root `test/`, `packages/web-client/test/` and
  `packages/remote-pacts/test/`), a statement to split into derived
  statements, naming its spec, line and id, then each such link's file
  and line, and exits 0. 

* {#s-w1c1et <arch} **Legacy test identities without a kind.** `concord remap`
  uses only resolving `@tested-by` links as evidence: exactly one distinct
  implementation region in exactly one inferred module permits `#ut-`,
  while multiple regions or modules permit `#it-`. With no resolving link,
  unresolved links, or conflicting module evidence, it preserves the marker
  and references and reports that a human must classify the test. It never
  infers kind from test names, source location, or file names.
* {#s-rlipti <arch} A run that processes valid part lists and encounters no invalid list
  exits 0.
  