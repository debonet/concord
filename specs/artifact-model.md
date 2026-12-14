# Concord artifact relationship model

Statement ids: complete

## Purpose

Concord links specifications, tests and code:
`concord diagnostics` reports which statements tests prove, which statements
code implements, which tests are declared to verify each implementation
file, which spec owns each test, and how every other type of spec line
(`specs/artifact-markers.md`) is satisfied.





## API

* {#s-mp16u6 <arch} `concord query --probes` lists
  every probe statement and the tests that prove it (Probe flags, below).
* {#s-1fwxnq <arch} A path naming no spec produces no report and exits non-zero.
* {#s-381ak1 <m-oxym3o} Concord's artifact model reads Markdown under both `spec_directories` and `intent_directories`; motive markers in either location participate in the same id and root-reference index, so existing motives in spec files remain valid during migration.
* {#s-z9ux9b <m-kq3ywd} Concord's artifact model reads Markdown under `spec_directories`, `intent_directories` and `guidance_directories` and indexes spec (`s`), motive (`m`) and guidance (`g`) markers in one project-wide marker and reference index; existing `g` markers under spec directories remain valid during migration.

## Test names

* {#s-ns2gme <s-62b8ec} **Names carry nothing.** The name of a test or a
  `describe` (`test`, `it`, `describe`, and their `.each`, `.only` and
  `.skip` forms) is free text: the command reads it only to name the test in
  its output and to match terms in `--candidates`, and no list, count or
  exit code of any run depends on what a name holds, whatever kebab-case
  token, backtick span or comma-separated run it opens with.
* {#s-l9g0ah <s-62b8ec} **No name-based inventories.** No run's output holds a
  list or count whose entries are selected by test-name content or naming
  form, including ids no test carries, orphan names, or unlisted kebab-case
  names. A report selected on other grounds may display a test name as its
  label; the name's wording does not affect whether or how often the test
  appears.
* {#s-dpoj4a <arch} **How a name is read.** A name is read as written in the
  source: a `.each` name with its placeholders unexpanded, and a name
  written as string literals joined by `+` as their join.
* {#s-xctmyf <arch} When a test call's `.each` table argument opens with a
  backtick, its first unescaped closing backtick ends the argument; if
  there is no closing backtick, the rest of the test source is part of
  the argument.
* {#s-cwbb50 <arch} An unterminated string literal in a test call's name is read as no name.
* {#s-k9c32y <arch} An unterminated bracket group while masking a test file's source extends to the end of that file; text after its opening bracket is not read as test declarations.
* {#s-b1flmr <s-mrxt8t} **Required headings are ordinary.** A heading or a line
  whose text begins with the word `Required`, and the blocks after it, are
  read as any other heading, paragraph or bullet: a backticked token
  opening a bullet there is statement text like any other, and in a
  complete spec such a bullet is statement-shaped by the rule of
  Completeness (Statement ids, below).
* {#s-pjx54j <arch} **Declared test wrappers.** A test file may declare a
  function as a test wrapper with a wrapper line: a `//` line comment
  whose whole text, after optional leading whitespace, is `@test-wrapper`,
  one or more spaces and a JavaScript identifier, and nothing after but
  trailing whitespace.
  {#s-b01rqk <arch} A wrapper line is recognized only in the test file's header,
  where a file-level owner line may sit.
  {#s-8xr9d5 <arch} In that file a call to the declared identifier whose first
  argument is a string literal, or string literals joined by `+`, is a
  `test` call wherever this spec reads one: that argument is its name, it
  is owned and linked as a `test` is, and an owner line directly
  above it sits above a test. 

## Test files and owner lines

* {#s-te9wza <arch} **Test files.** A test file is one the configured language
  reading recognizes under a configured test directory, or one explicitly
  listed by the project in `test_files` (`specs/concord-process.md`, The
  settings file).
  {#s-0abyvp <arch} Every other file there, a helper module or a fixture, is no
  test file: the command reads no owner, link or wrapper line in it,
  counts none of its calls as tests, and names it in no list.
* {#s-98jxk4 <arch} **Owner lines.** Every test is owned by the spec, or specs, of the
  module it makes sure works. Ownership is written in the test file, never
  in a spec. Every test file in the repo is JavaScript, so an owner line
  is a `//` line comment whose whole text, after optional leading
  whitespace, is `// @spec <project-relative-spec-path>.md`, with one or more spaces
  between `@spec` and the path and nothing after the path but trailing
  whitespace. The path is relative to the repo root wherever the test file
  sits, names an existing Markdown spec under one of the project's declared
  spec directories, and may hold subdirectories
  (`// @spec specs/web/web-client-build.md`). Any `//` line comment whose
  text begins `@spec` is read as an owner line, well formed or not. An
  `@spec` inside a `/* */` or `/** */` comment is not an owner line and is
  ignored.
* {#s-bnkk62 <arch} **Where an owner line may sit.** A file-level owner line sits in the
  file's header: before the first line that is neither blank nor part of
  a comment, so above `'use strict'` and every `require`. When the file
  opens with a jest docblock (`/** @jest-environment … */`), the owner
  lines sit after that docblock, which must stay the first thing in the
  file for jest to read it. A block-level owner line sits in a run of one
  or more consecutive owner lines whose next line, with no blank line
  between, opens a `describe`, `test` or `it` call (their `.each`,
  `.only` and `.skip` forms included), below the header. An owner line in
  the header is file-level even when the header's next line opens such a
  call. Every other owner line is misplaced.
* {#s-pslzjw <arch} **Which specs own a test.** The file-level owner lines form the file's
  owner set. A block-level run forms the owner set of the call it sits
  above, and that set replaces, not adds to, the owners the call would
  otherwise have, for the call and everything nested inside it. A test's
  owners are the set of its nearest enclosing call, itself included, that
  carries a block-level run, or the file's set when none does.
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

* {#s-gry2es} **Statement markers.** A statement id is `s-` followed by
  six characters, each a lowercase letter or a digit, and a spec marks a
  statement by writing `{#s-xxxxxx}` at the statement's start, as in
  `* {#s-xxxxxx} A closing dialog closes only itself.` Any `{#s-` in a
  spec outside a backtick code span and a fenced code block is read as a
  marker, well formed or not. A marker is `{#`, an id part, an optional
  root list (Statement roots, below), an optional surface flag (Derived
  statements, below), an optional probe flag (Probe flags, below), an
  optional
  `not-yet-implemented` flag (Not-yet-implemented statements, below) and
  `}`. A placeholder cannot carry the `not-yet-implemented` flag. A marker is malformed when
  its id part is neither `s-` followed by six lowercase letters or
  digits nor a placeholder's; when it has no closing `}`; when it sits
  in a heading; or when the statement it covers is empty. A
  `{#s-` inside a code span or a fenced code block is not a marker and is
  statement text.
* {#s-ar1i87} **Placeholders.** A marker whose id part is `s-?`, alone
  or followed by a label (Statement roots, below), is a placeholder. It opens and covers a statement as any marker does, but
  that statement has no id: no link resolves to it, no query form
  answers for it, and it is never an unproved statement. The assign
  command gives it an id (Assigning ids, below).
* {#s-ilmml1} **The statement a marker covers.** Outside fenced code
  blocks a spec splits into blocks: a heading line; a table row, a line
  opening `|`; a bullet, from a line opening with optional indentation,
  then `*`, `-`, `+`, or digits followed by `.` or `)`, then a space,
  through the lines after it up to the next blank line, bullet, heading,
  table row or fence; and a paragraph, any other run of non-blank lines
  up to the same boundaries. A marker covers the text of its block from
  just after the marker up to the block's next marker or, when none
  follows, the block's end. A block's text excludes a bullet's
  indentation and list marker and, on every line of a blockquote, its
  leading `>` characters; text in a block before its first marker is
  covered by no marker.
* {#s-w2msh4 <arch} **Fenced code blocks.** A fence opens on a line that,
  after optional leading whitespace, begins with three or more backticks
  or three or more tildes, whatever follows that run on the line.
  {#s-jg7ill <arch} It closes on the next line that, after optional leading
  whitespace, holds a run of the same character at least as long as the
  opening run and nothing after it but whitespace; the opening line, the
  closing line and every line between are the fenced code block.
  {#s-ytmdql <arch} A line opens no fence when its start lies inside a backtick
  code span: a run of one or more backticks in a block, matched by the
  next run of exactly the same length in the same block, the span's text
  running between them across line breaks. {#s-pwxuov <arch} So a code span
  opened on one line of a bullet and closed on the next, the next line
  beginning `~~~`, opens no fence, and the markers after it are read.
  {#s-mm67bx <arch} A backtick run with no matching run before its block ends
  opens no code span.
* {#s-qln1ta} **The text hash.** A statement's text is normalised by
  collapsing every run of whitespace, line breaks included, to one space
  and trimming both ends; nothing else changes, so backticks, bold and
  punctuation count. Its hash is the first seven characters of the
  lowercase hexadecimal SHA-1 of the normalised text's UTF-8 bytes, a
  statement's inclusions replaced first (Derived statements, below). So
  rewrapping or reindenting a statement keeps its hash, and any other
  edit to its text changes it.
* {#s-mijuu3} **Duplicate ids.** An id marked at two or more places, in
  one spec or in several, is a duplicate, and diagnostics reports every
  place that marks it.
* {#s-dnhtza <arch} A test link naming an id held at more than one
  marker does not resolve to any of those markers.
* {#s-2nx55n <arch} A query naming an id held at more than one marker
  resolves to none of those markers.
* {#s-eawgvu <arch,m-154s6w} **Test links.** A test file may contain `@proves s-xxxxxx@hhhhhhh` directive comments. The statement id and seven-character lowercase hexadecimal hash name one specification statement. One directive names one statement. Any supported comment whose text begins `@proves` is read as a link, well formed or not; text inside strings, literals or comments the language reader does not accept is not a directive.




* {#s-tv24sx} **Completeness.** A spec is complete when the first
  non-blank line after its `#` title is exactly `Statement ids:
  complete`. In a complete spec a block is statement-shaped when it is a
  paragraph or a bullet; it lies after the first level-2 heading, under
  no level-2 heading whose text begins with the word `Purpose` or
  `Dependencies`; and its text before its first
  marker, or its whole text when it has none, holds a letter or a digit
  and, trimmed, does not end with `:`. Headings, table rows and fenced
  code blocks are never statement-shaped. A marker in a section exempt
  from this rule is still read, and its statement is checked like any
  other. {#s-u2lhta} A spec's tests are the tests whose owners include it. A
  complete spec has three completeness failures beside its unproved
  statements: each statement-shaped block with unmarked text, naming the
  spec, the line and the text's opening words; each placeholder in it,
  naming the spec, the line and its statement's opening words; and each
  of its tests that proves none of its statements, naming the file, the
  line and the test.
* {#s-emmdvh} **The statement lists.** Beside the ownership lists, the
  command reports (6) each malformed marker and each duplicate id,
  naming the spec, the line and the text; (7) each marked statement that
  no test proves and that is no root (Statement roots, below), naming the spec, the id and the line; (8) each link
  line that does not resolve, naming the file, the line and the text;
  (9) each stale link, one whose recorded hash differs from its
  statement's current hash, naming the file, the directive line, its owned
  source range, the id and both hashes; (10) the
  completeness failures of each complete spec; (11) each removable
  owner line, naming the file and the line; and (12) each placeholder,
  naming the spec, the line and its statement's opening words. Missing
  test and implementation entries for a `not-yet-implemented` statement
  are identified as such in (7) and (31). {#s-e287lm}
  With no argument it reports all lists over the whole tree and exits 0.
* {#s-eboekv <arch} The report ends with `<proved> of <total> statements proved by a test`,
  where `proved` counts statements with at least one test proof and `total`
  counts every statement in the report's scope; the line ends with a newline.
  {#s-b8vvpd} With a spec path it reports (6), (7), (10) and (12) for that
  spec, (8) and (11) over that spec's test files, and (9) for links
  naming that spec's statements wherever they sit. It exits non-zero
  when (6) holds an entry for that spec, (8) an entry in one of its test
  files, or (9) any entry, and, for a complete spec only, when (7) or
  (10) holds any entry, except that a (7) entry for a statement marked
  `not-yet-implemented` does not change the exit code; (11), (12), and (7) of a spec that is not
  complete, never change the exit code. So a placeholder is reported
  and fails a run only through a complete spec's completeness failures.
  {#s-5vv5ht <arch} With a spec path it also reports, under its own heading,
  (19) each stale link in one of that spec's test files that names
  another spec's statement, naming the file, directive line, owned source
  range, the id, the spec marking it and both hashes.
  {#s-nudxy0 <arch} (19) never changes the exit code, so a stale link fails
  only the run with the path of the spec whose statement it names.
* {#s-qsqazd <m-gd4p2n,m-crpm38} List (40) reports each malformed, duplicate, orphaned, multiply-associated, unclassified legacy, or missing test identity marker, naming the test file, declaration line and marker or test-unit name where available. A nonempty (40) refuses the commit gate. With no argument it reports (40) across the project; a spec-path run also reports it for test files owned by that spec.



* {#s-22a0wo <m-sjwtwk} A file read through an eligible `.concord` sidecar is an implementation file for (31), (32), statement queries and implementation coverage; the implementation target is the file beside the sidecar, and the sidecar path and line locate its directives.
* {#s-8qhv2d <m-sjwtwk} List (38) reports each discovered `.concord` sidecar that is not read because its target is absent, not a regular file, recognized as a comment-capable implementation file, a test file whose reading supports inline test identity markers, is itself a sidecar, or has a malformed, stale, ambiguous or modifying diff. It names the sidecar and reason. With no argument it reports all such sidecars; a run with a spec path does not report (38).
* {#s-r95w4f <m-sjwtwk} A nonempty (38) refuses the commit gate.
* {#s-tdw4gj <arch,m-6pxcni} With no argument it reports (31), (32), (33) and (36) over the whole tree and exits 0; with a spec path it reports (31) and (36) for that spec's statements, (32) over implementation files naming those statements and (33) for references naming that spec's statements, exiting non-zero on (33) or (36), on (31) when the spec is complete and the statement is not marked `not-yet-implemented`, and on (32) when the implementation file names a statement in a complete spec.
* {#s-yyl1i0 <arch,m-6pxcni,m-2xr2e6} A legacy path-only `@tested-by` reference resolves only when its test file has a resolving `@proves` region for at least one statement implemented by the reference's effective source region.
* {#s-uc5ici <arch,m-6pxcni,m-2xr2e6} A stable `@tested-by #ut-` or `@tested-by #it-` reference resolves only when that exact test unit's effective `@proves` links prove at least one statement implemented by the reference's effective source region.
* {#s-dugs24 <arch,m-6pxcni,m-2xr2e6} A legacy path-and-location `@tested-by <path>#tu-<hash>` reference remains readable during migration and resolves only when it identifies exactly one current test unit.
* {#s-aosgdr <arch,m-itacmk} List (43) reports every resolving `@implements` reference whose owned region lacks a resolving `#ut-` test-unit link proving the same statement. An integration-test or unclassified legacy test-unit link does not satisfy this finding. `validate` refuses each entry unless `--allow-uncovered-code` is supplied.


* {#s-uajdrr <m-c7c59d} Every parsed test call whose source overlaps a resolving `@proves` group receives all statements named by that group; a single group can therefore prove multiple `#ut-` or `#it-` calls.
* {#s-zsvqnc <m-97esna} For each (42) entry, `validate` directs the agent to `concord migrate link-refine --next`; for each (43) entry, it directs the agent to `concord migrate test-refine --next`.
* {#s-g5pdw8 <m-skitwz} List (44) reports each specification statement whose derivation ancestry reaches a superseded motive, following statement roots and inclusions transitively. It names the obsolete statement and the superseded motive; every entry refuses `concord validate` and directs the agent to remove the obsolete statement, add a newly identified replacement statement if the requirement remains, then update or remove affected links.
* {#s-cbasgi <m-msemdh,m-2id1z1,m-mhakrx,m-qtajns} List (45) reports each missing, malformed, duplicate, multiply-associated, or misplaced persistent `#im-` implementation-group identity, naming the source file or sidecar, marker or directive lines, and affected group. Every entry refuses `concord validate` and directs the user to `concord remap` or `concord remap --migrate-implementation-identities` as applicable.
  
* {#s-eel840} **Query forms.** `--hash <id>` prints the statement's
  current hash alone on one line and exits 0. {#s-6gfnun} `--sid <id>`
  prints the spec and line where the id is marked, including its marker
  flags, then one line per
  test-region link and implementation reference naming the id, giving the file,
  the marker line, the owned source line range when applicable, the recorded hash and whether it is stale; when
  none names it, it says so; it exits 0. {#s-wrdbhk} `--candidates <id>`
  ranks the statement's spec's tests that its links do not already
  cover. A test scores 1 for each distinctive term of the statement found,
  verbatim and case-sensitively, in the test's name, an enclosing
  `describe`'s name, or the test's body, the source text of its call.
  The distinctive terms are the contents of each backtick code span and
  each double-quoted span in the statement's text that are three or more
  characters long, each counted once. Tests scoring 0 are omitted; the
  rest print highest score first, ties by file path then line, each with
  its file, line, name, score and the terms it matched; the
  run exits 0, with an empty list when none scores. {#s-kzyb2a} For an
  id no spec marks, or a duplicate id, each query form names the problem
  on stderr, prints nothing on stdout and exits non-zero.
* {#s-kyro7r <arch} **The hash table.** `--hashes` is a query form taking no id.
  It prints one line per id held by exactly one marker, of every line type,
  `<id> <hash> <spec path>`, the hash as `--hash` prints it, ordered by spec
  path and then by line, and exits 0. {#s-95ao2f <arch} It writes nothing, and
  it prints no line for a placeholder or a duplicate id.
* {#s-taoc14 <arch} **Current test identities.** `concord remap` assigns a
  fresh suffix only to explicit `{#ut-?}` and `{#it-?}` placeholders,
  preserving each prefix and placing the marker at the language reading's
  declared identity location. It never assigns an identity to an unmarked
  test call, and it preserves every existing valid `#ut-` and `#it-` id.

* {#s-w1c1et <arch} **Legacy test identities without a kind.** `concord remap`
  uses only resolving `@tested-by` links as evidence: exactly one distinct
  implementation region in exactly one inferred module permits `#ut-`,
  while multiple regions or modules permit `#it-`. With no resolving link,
  unresolved links, or conflicting module evidence, it preserves the marker
  and references and reports that a human must classify the test. It never
  infers kind from test names, source location, or file names.
* {#s-smwwmb <arch} **Legacy test-unit links.** `concord remap` rewrites a
  resolvable `@tested-by <path>#tu-<hash>` reference to the assigned
  `@tested-by #ut-xxxxxx` or `@tested-by #it-xxxxxx` form, retaining its
  directive group and source location. It leaves a stale or ambiguous
  legacy reference unchanged for the checker to report. These source and
  sidecar edits are included in the command's output.
* {#s-pe5j7a <arch} For each spec assignment, `concord remap` prints
  `<spec path>:<line>  <new id>  <opening words>`. For each test identity
  assignment or legacy-link rewrite, it prints
  `<file path>:<line>  <new id or old target -> new target>`, and exits 0.
* {#s-ps7py0 <arch} When a run has no placeholder, unstamped root reference,
  retyped root reference or pointer target, missing test identity, or
  resolvable legacy `#tu-` reference to update, `concord remap` prints
  nothing, writes nothing, and exits 0.
  {#s-4iu1qg <m-msemdh,m-0ctk3u} `concord remap` also replaces every `#im-?` placeholder with an eight-character id and writes its marker immediately after that implementation group's complete contiguous directive group, including adjacent `@tested-by` and `@checks` directives. Once `implementation_identity_version: 1` is recorded in `concord.json`, it also assigns persistent nonce-based ids to newly added implementation groups that have no marker; it never recalculates or changes an existing valid id. `concord remap --migrate-implementation-identities` materializes each legacy group's current location-derived id before source movement and records that version. It refuses to migrate if a group has a duplicate, malformed, or ambiguously associated identity, and reports the affected group without changing it.

## Statement roots

{#d-2rc0nq <arch} **Root** — a statement that other statements, its conclusions, stem from:
a ruling or goal of the CEO's recorded verbatim, or a statement derived from
one. A conclusion that no recorded words of his support names `arch`
instead, a decision made on his behalf; one that his words support only
in part names `arch` beside the references to them.




* {#s-l2muht <m-2bla2f,m-qqzdr9} **Root lists.** A marker may carry a root list
  naming what its statement stems from: after the marker's id part, one
  space, `<`, the list, and the marker's closing `}`, as in
  `{#s-xxxxxx <s-aaaaaa}`, `{#s-xxxxxx <s-aaaaaa,s-bbbbbb}` and
  `{#s-? <arch}`. The list is one or more entries separated by commas
  with no spaces, each a root reference or the word `arch`, with `arch`
  at most once and in any place, as in `<arch,s-aaaaaa`. {#s-s0vyhy <arch} The
  root list is part of the marker, not of its statement's text, so adding,
  changing or stamping a root list never changes its statement's hash.




* {#s-6or7az <arch} **Malformed root lists.** A root list is malformed when it
  does not follow the forms above, `arch` written twice included;
  when it names the same statement twice; when a reference names an id
  marked at no place or at more than one, or a label that no placeholder
  in its spec carries; when it names its own statement; or when following
  root references from its statement leads back to that statement through
  any number of statements in any specs, in which case every root list on
  that cycle is malformed. 

* {#s-nx9ksh <m-q5zmcy,m-cujp57} **Motive supersession query.** `concord query --supersession
  <m-id>` prints the direct supersession chain beginning at that motive,
  including each motive's path, line and id, and identifies the terminal
  motive as current. An unknown, ambiguous or non-motive id prints a diagnostic
  to standard error, nothing to standard output and exits non-zero. `--sid` and
  `--root` also include a motive's direct `superseded by` and `supersedes`
  relationships; they retain all existing root and conclusion results.
## Derived statements



{#d-h7ovzy <m-5err3p} **Derived statement** — a statement whose text includes another line, its
parent, by an inclusion, and states the parent's rule for one surface or
one arm, as `{s-xxxxxx} applied to the browser`: the parent states the
rule once, and each derived statement is proved and implemented whole.

* {#s-s0x8ie <m-4til6h} **Surface flags.** A derived statement names the surface
  it states its parent's rule for with a surface flag in its marker: one
  space, `surface=` and one label of one or more lowercase letters, digits
  or `-`, after the marker's root list and before its probe flag, as in
  `{#s-xxxxxx <s-aaaaaa surface=browser}`. {#s-m3nvmc <arch} The surface flag is
  part of the marker, not of its statement's text, so adding, changing or
  removing it never changes its statement's hash.
* {#s-ni7ark <m-4til6h} **The parent lists nothing.** A surface flag on a
  statement whose text holds no inclusion is malformed, and so is a surface
  flag on a marker of any type but `s`, each reported in (6).
  {#s-xo5d9n <arch} A surface flag with an empty label, a label in any other
  form, or more than one label is malformed, reported in (6).
* {#s-nktt4y <m-4til6h} **No missing surface is reported.** No list, no exit code
  and no gate entry names a parent for a surface that no statement derived
  from it carries, or names a derived statement for its surface.
* {#s-ixasv4 <m-5err3p} **Inclusions.** A statement's text may include another line
  by an inclusion: `{`, that line's id, and `}`, written anywhere in the
  text, as in `{s-xxxxxx} applied to the browser`. 
* {#s-8ej89k <arch} **Read in statements only.** In a statement's text, outside a
  backtick code span and a fenced code block, any `{` directly followed by
  a lowercase letter and `-` is read as an inclusion, well formed or not.
  {#s-yallh6 <arch} The same characters in a line of any other type, or in text
  no marker covers, are plain text.



* {#s-c9xoyo <arch} A test link naming a derived statement is stale
  when its recorded hash differs from that statement's current hash.
* {#s-271vlg <arch} An implementation reference naming a derived
  statement is stale when its recorded hash differs from that statement's
  current hash.
  {#s-dglucu <arch} Replacing a label reference in an inclusion with the id it
  names changes no hash.

* {#s-ihqgan <arch} `--candidates <id>` reads a statement's distinctive terms from
  its text with its inclusions replaced as for its hash.

* {#s-2vyccd <arch,m-5err3p} **A root is implemented through its conclusions.** (31)
  names no root, as (7) names none; each of a root's conclusions is named
  in (31) as any statement is.
* {#p-h2d7vz >s-x7m9qd,s-wcdjwh} Part-list marker syntax and split-parts migration behavior are defined by their responsibility specifications.
  {#s-lf00bp <m-5err3p} A link line carrying one or more spaces and `part=` after
  its hash is malformed and does not resolve, and its (8) entry says the
  same.
* {#s-zybg31 <arch} `--cross-suite` is a query form. It prints each statement
  whose resolving links cover tests in two or more of the three suites
  (the root `test/`, `packages/web-client/test/` and
  `packages/remote-pacts/test/`), a statement to split into derived
  statements, naming its spec, line and id, then each such link's file
  and line, and exits 0. {#s-b21zr4 <arch} It writes nothing, and it lists no
  statement whose links all sit in one suite, however many files they
  span.

### Splitting part lists

* {#s-wcdjwh <m-5err3p} `concord migrate --split-parts` is the canonical form for splitting part lists.
* {#p-2cc0ap >specs/command-architecture.md#removed-command-transition} The former checker-command alias is no longer a canonical invocation.
  {#s-jsdtad <arch} `concord migrate --split-parts` rejects any additional argument
  by mapping nothing, printing its usage line to stderr and exiting 2.
  {#p-2cd0aq >specs/command-architecture.md#removed-command-transition} Former compatibility option behavior is described by the dated migration guide.
* {#s-5fldjm <arch,m-5err3p} **Specs.** For each statement whose marker carries a
  part list of two or more labels, each one or more lowercase letters,
  digits or `-`, separated by commas with no spaces and none written
  twice, it removes the part list from the marker, leaving the marker's
  id, root list and probe flag and the statement's text as they were, and
  writes directly after the block holding that statement one bullet per
  label, in the list's order, at that block's indentation, each
  `{#s-<new id> surface=<label} {s-<parent id>} applied to the <label>.`,
  with the parent's probe flag, when it carries one, after the surface
  flag.
  {#s-m69cme <arch} Each new id is minted as Assigning ids mints one.
* {#s-6ujq8d <arch,m-5err3p} **Test links.** In every test file it rewrites each
  link line naming a split statement with a label of its part list into a
  link line naming that label's derived statement with no label, stamped
  with the derived statement's current hash when the recorded hash was
  current, and with the recorded hash unchanged when it was stale, so a
  stale link stays stale. {#s-rn2itq <arch} It replaces each test-implementation
  reference naming a split statement with one reference per label whose
  link lines cover a test it covers, naming that label's derived
  statement, stamped by the same rule. {#s-9bzl8i <arch} A test-implementation
  reference naming a split statement where no label's link lines cover a
  test it covers it leaves as written, and prints as Left by hand gives.
  {#s-3rhim7 <arch} It changes no other
  character of a test file.
* {#s-4y7ukm <arch} **Left by hand.** It leaves as written every implementation
  reference in an implementation file, every guard line and every part
  link naming a statement with no part list, and prints one line for each
  that names a statement this run splits or carries a part label,
  `<file path>:<line>  <id>  by hand`.
* {#s-q0jc18 <arch} For each derived statement it writes, `concord migrate --split-parts`
  prints `<spec path>:<line>  <new id>  <parent id>  <label>` on standard output.
* {#s-shy145 <arch} For each line it rewrites, `concord migrate --split-parts` prints
  `<file path>:<line>  <old id> -> <new id>` on standard output.
* {#s-rlipti <arch} A run that processes valid part lists and encounters no invalid list
  exits 0.
  {#s-iwko4c <arch} An invalid part list, a part list on a placeholder, or
  a part list on a marker whose id is duplicated is left as written and
  named on stderr with its spec path, original line number and reason. The
  command exits 1 after processing the other valid lists.
* {#s-gy5mqc <arch} With no part list in the specs and no part label in the test
  files it prints nothing, writes nothing and exits 0.

## Guard lines

{#d-44xe27 <arch} **Guard lines** — tests that prove no statement but keep another test's proof of one sound:
a paired self-test that plants the failure the proof checks for and shows
the check catches it; a guard that fails when the proof's loop would run
over nothing; a guard that shows a source scan sees what it scans for.
Such a test names the statement whose proof it guards.

* {#s-9eix2j <arch} **The guard line.** A test guards a statement through a
  guard line: a `//` line comment whose whole text, after optional leading
  whitespace, is `// @guards s-xxxxxx@hhhhhhh`, with one or more spaces
  after `@guards`, then the statement id, `@`, and the seven lowercase
  hexadecimal characters of the statement's hash as the line's author
  recorded it, and nothing after but trailing whitespace. One line guards
  one statement.
  {#s-4o88k8 <arch} Any `//` line comment whose text begins `@guards` is read as
  a guard line, well formed or not; `@guards` inside a `/* */` comment or
  a string or template literal is not.
* {#s-cs9i6p <arch} **Guard regions.** `@guards` groups use the same indentation-scoped region rules as `@proves`; test-framework nesting does not extend their scope. {#s-p6dv3k <arch} A test is guarded by the union of resolving guard groups whose owned source ranges overlap its body.
* {#s-i6cch2 <arch} **When a guard resolves.** A guard line resolves when it is well formed and names an id marked at exactly one place.
  {#p-n6c4yr >s-9d2h6w} Guard references use the canonical test-reference resolution and retyping rules.
* {#s-uny6ly <arch} **A guard proves nothing.** Every rule of this spec that
  names a link line, a link or a test's links means `@proves` lines only,
  except where this section counts a guard line. {#s-1yuomz <arch} A test that
  guards a statement never proves it, so a statement
  whose only resolving lines are guard lines is unproved wherever an
  unproved statement is reported or counted: (7), a complete spec's
  completeness failures, a root's satisfaction, `--probes` and
  `--cross-suite` included.
* {#s-svtfjm <arch} **Backed guards.** A resolving guard line is backed when at
  least one test proves its statement through a resolving link.
* {#s-8usccv <arch} **Where a guard counts.** A test covered by a backed guard
  line counts as proving that line's statement for derived owners, for the
  unlinked tests (21), and for a complete spec's tests that prove none of
  its statements, and nowhere else. {#s-0e75fk <arch} An unbacked guard line
  counts for none of these, so the test it covers is unlinked unless
  something else links it.
* {#s-0yoabr <arch} **Unbacked guards.** Beside the other lists the command reports (30) each unbacked guard region, naming the file, directive line, owned source range, id and spec marking it.
  {#s-fsp1a2 <arch} With no argument it reports (30) over the whole tree; with a
  spec path, for guard lines naming that spec's statements wherever they
  sit; (30) never changes the exit code.
* {#s-ctbylk <arch} **Unresolved and stale guards.** A guard line that does not
  resolve is reported in (8), and a guard line whose recorded hash differs
  from its statement's current hash is stale and reported in (9) and (19),
  each as a link line in its place would be, with the word `guard` beside
  the id, and each changes the exit code as that link line would.
  {#s-yltboo <arch} A stale guard line still resolves, as a stale link does.

{#s-nc5n19 <arch} `--candidates <id>` omits no test for guarding
  the statement.

## Probe flags

{#d-1hzkcp <arch} **Real-process probe** — a test that needs a real child process and may
therefore raise its timeout, where an adopting project's test rules allow
it. The spec owning the module that starts the child declares it with a
probe statement, and the project's timeout fence asks this command which
tests prove one.

* {#s-ptc52y <arch} **The flag.** A marker may end with one space and the word
  `probe` directly before its closing `}`, after its root list when it
  carries one, as in `{#s-xxxxxx probe}` and `{#s-xxxxxx <arch probe}`.
  It marks a Real-process probe.
  Wherever a rule above places the closing `}` directly after a root list,
  the flag may stand between them.
* {#s-r1opde <arch} The probe flag is part of the marker, not of its statement's
  text, so adding or removing it never changes its statement's hash.
* {#s-vwf1wr <arch} A statement whose marker carries the flag is a probe
  statement.
* {#s-0ovkpr <arch} **The probe query.** `--probes` is a query form. It prints each
  probe statement, naming its spec, line and id, then one line per test the
  statement's resolving links cover (What a link covers), giving the test's file, the line of its call and its name, and
  exits 0. {#s-nksahd <arch} It writes nothing.

## Not-yet-implemented statements

* {#s-6dpng1 <arch,m-cujcht} **The flag.** An assigned statement marker may end with one space and
  `not-yet-implemented`, after its root list and `probe` flag when
  present, as `{#s-xxxxxx not-yet-implemented}` or
  `{#s-xxxxxx <m-yyyyyy probe not-yet-implemented}`.
  The flag is marker metadata and does not change the statement's text hash;
  it cannot appear on a placeholder.

* {#s-8g5yno <arch,m-cujcht} **What remains required.** The checker still reports a
  flagged statement with no proving test or no resolving `@implements`
  reference, identifying its `not-yet-implemented` status. Those two missing
  links do not fail complete-spec coverage or refuse a commit.
  Every other completeness failure and every malformed, unresolved or stale
  link is checked as usual.
## The three-way map


* {#s-zkmk3f <arch,m-ulzcp5,m-tpuy30} A project-collection target discovers child-project spec paths.
* {#s-8s6i8z <arch,m-ulzcp5,m-tpuy30} The parent project map does not merge child statements or resolve child links discovered through a project-collection target.
* {#s-yt94mj <arch,m-ulzcp5,m-tpuy30} An `i` line marker does not accept a target list.
* {#s-2l6ys1 <arch,m-r3llz8} An implementation file is a non-test code file in a directory and language the project declares for reading (`specs/concord-process.md`, The settings file).

* {#s-m4fr78 <m-sjwtwk} A regular non-test file under a configured `read_directories` that no configured language reading recognizes as an implementation file is an implementation artifact when it has an eligible `<path>.concord` sidecar; its sidecar's valid references count for the artifact as implementation references.
* {#s-01nsp8 <arch,m-qu5x9t} Each `@implements` group names statements implemented by the source region it owns, except that a group in the implementation file's header names statements implemented by the whole file.
* {#s-23wmhe <arch,m-r3llz8,m-2xr2e6} A modern `@tested-by` reference in an implementation file names one test unit that verifies code in the reference's owned source region. A legacy path-only reference names a test file and remains accepted for backward compatibility, but is reported in (39); either reference's owned source region is the whole file when the directive is in the header.
* {#s-3m6dwj <arch,m-r3llz8,m-2xr2e6} Each `@checks` reference in an implementation file names an interactive check supported by the reference's owned source region, or the whole file when it is in the header.
* {#s-4hsltb <arch,m-6pxcni,m-2xr2e6} The command reports each implementation file with no resolving `@tested-by` reference, and each `@tested-by` reference whose named test file or test unit proves none of the statements implemented by that reference's source region.
* {#s-2vgnq6 <arch,m-cujcht} **Status conflicts.** List (36) reports each statement marked
  `not-yet-implemented` that has a resolving implementation reference, naming
  the spec, statement id and implementing file. With no argument it reports
  (36) over the whole tree; with a spec path it reports (36) for that spec's
  statements. It exits non-zero when (36) holds an entry.
* {#p-y0pvqs >specs/spec-coverage.md} These reports check the declared link graph; measured execution and source-line attribution are specified in `specs/spec-coverage.md`.
* {#p-m2fyo9 >specs/spec-coverage.md} `spec-coverage` reports which tests execute each source line, with uncovered regions visible for review.

## Statements that describe a test


* {#d-5oba7n <m-e58y5d} **Test statement** — a statement that describes a test
  case rather than what the code does, as "a held form whose turn an
  interrupt ended, then a restart, makes one continuation; paired, the same
  block moved past makes none": the test that is that case carries it out,
  and no implementation file does.
* {#s-fiabr2 <m-e58y5d} **Implementation by a test.** A test file may carry `@implements s-xxxxxx@hhhhhhh` groups, using the same indentation-scoped region rules as `@proves`, to name test statements carried out by the regions they own; such links are test-implementation references. {#s-k3nucf <arch,m-e58y5d} Test-implementation references are read in every test file, whether or not its directory is one the project declares for reading code.
* {#s-obz7rg <arch,m-e58y5d} **Region scope.** A test-implementation group applies to its owned source region, not to a test declaration or the whole file. {#s-9ho983 <arch,m-e58y5d} Test-implementation groups use the same indentation rules as other source-region links.
* {#s-nlzsly <m-e58y5d} **With a proof.** A test-implementation group resolves when it names a valid statement and at least one discovered test call intersecting its region proves that statement through a resolving `@proves` group.
* {#s-ljxzt6 <m-e58y5d} A test region may both prove and implement one statement, when its effective `@proves` and `@implements` sets name the same id.
* {#s-0n3sm5 <arch,m-e58y5d} **Counted as an implementation.** A resolving
  test-implementation reference counts for its statement in (31) as a
  resolving `@implements` reference in an implementation file does, so a
  statement a test both proves and implements is named in neither (7) nor
  (31).
* {#s-9wbr29 <arch,m-e58y5d} **Never a proof.** A test-implementation reference
  proves nothing and links no test: it counts for no derived owner, no
  unlinked test (21) and no completeness failure.
* {#s-w4wun2 <arch,m-e58y5d} **Reported in (33).** A malformed, misplaced, unresolved or stale test-implementation group is an entry of (33), naming the test file, directive line, owned source range and id; {#s-dssqhc <arch,m-e58y5d} a group whose region contains no test call that proves its statement says so.
* {#s-sg7zoy <arch,m-e58y5d} **No `@tested-by` from a test file.** A test file is
  never an implementation file, whatever references it carries, so (32)
  never names it and no `@tested-by` reference is required of it.
* {#s-sy7274 <arch} A `@tested-by` or `@checks` directive in a test file is
  misplaced, an entry of (33) naming the file and the line.
* {#s-e6bz23 <arch} `--sid <id>` lists each test-implementation group naming the id among the implementation references, giving the file, directive line, owned source range, recorded hash, whether it is stale, and the word `test`.

## Dependencies

* `specs/concord-process.md` — the settings file declaring the suites whose
  test files it reads, and the one command line every adopting project
  runs it by.
* {#p-d023qi >specs/artifact-markers.md,specs/human-checks.md} The
  rest of Concord: `specs/artifact-markers.md` holds the line types
  beside the statement (pointers, definitions, motives, guidance) and the
  rules for retyping a spec; `specs/human-checks.md` holds the
  interactive checks, their verdicts and the CEO's worklist page.
