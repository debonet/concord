# Concord artifact markers and relationships

Statement ids: complete

## Purpose

Concord's marker types: the kinds of specification line beside a statement, how each
is marked, and how Concord checks that each is satisfied.

## Line types




* {#d-yhsx1r <m-v9bxg2,m-la578k} **Concord** — the product name and
  spec, test and code linking framework that `specs/artifact-model.md` and its
  sibling specs define, run as `concord diagnostics`.
* {#s-fc5ccj <m-k55xs4} **Six line types.** A line is the text a marker covers
  (The statement a marker covers), and its type is the letter its id
  opens with: `s` a statement, which tests prove; `p` a pointer, to spec files
  or to other lines in specs; `d` a definition of a term; `m` a motive, which the
  lines derived from it carry out; `i` an interactive check, which the
  CEO performs by hand; and `g` guidance, an instruction that tests and
  code cite when they are built one way and not another. Wherever
  Concord's specs say statement they mean an `s` line.
* {#s-ahh18p <m-fs0ztp} **Statement granularity.** Each `s` line states one
  coherent, independently testable obligation: one behavior or condition
  whose satisfaction can be decided from its own expected outcome. A line
  that joins independently satisfiable obligations is too broad and must be
  split into separate statements, one per obligation. Multiple sentences may
  express one obligation; sentence count alone does not determine granularity.
  Each independently verifiable aspect of a motive or requirement has its own
  statement, so implementation and proof links can identify which aspects they
  cover.
* {#s-8yzzoh <arch} **Markers of every type.** Any `{#` in a spec directly
  followed by a lowercase letter and `-`, outside a backtick code span
  and a fenced code block, is read as a marker, well formed or not. Its
  id part is a type letter, `-` and six lowercase letters or digits, or a
  placeholder: a type letter, `-?` and an optional label, as in `{#p-?}`
  and `{#m-?ruling1}`. {#s-eab7vh <arch} Every rule of Statement ids for
  reading, covering, hashing, placing and malforming a marker, and Case
  ids' reading of a marker that opens a bullet, holds for a marker of
  every type alike. {#s-2k6v9x <arch} A marker with a type letter other than `s`, `p`, `d`, `m`, `i` or `g` is malformed and reported in (6).
  {#s-8p4n1c <arch} A probe or `not-yet-implemented` flag on a marker of any type other than `s` is malformed and reported in (6).
  {#s-x7m9qd <m-5err3p} **Part-list syntax.** A part list is one space, `parts=` and any text after it inside a marker, as in `{#s-xxxxxx parts=terminal,web}`. {#s-4m6qz8 <m-5err3p} A marker carrying a part list is malformed and its entry in (6) identifies it.
* {#s-n10cb0 <arch} **One body, one line.** An id's body is its six characters
  after the type letter and `-`. Two markers whose ids share a body,
  whatever their type letters, are duplicates as Duplicate ids says, and
  every place is reported in (6). {#s-41v1mp <arch} So a line changes type by a
  change of the letter in its marker alone: its body, text, hash, root
  list and stamps stay as they were.
* {#s-rmpj20 <arch} **Retyped references.** A reference is a root reference, a
  pointer target, a test link, an implementation reference, a test-file reference, a hand-check reference or a guidance reference. A reference naming
  an id that no marker holds, while exactly one marker holds its body
  under another type letter, is retyped: it does not resolve, and every
  list naming it gives the id it now has. 
  

* {#s-xt2qjj <arch} **Only statements are proved.** A test link naming a line of
  any type but `s` does not resolve, and (8) names the type it names.
  {#s-1jdhhf <arch} `--candidates` on a line that is not a statement names the
  problem on stderr, prints nothing on stdout and exits non-zero.

### Pointers


* {#s-7h4j0s <m-k55xs4,m-tpuy30} **Target lists.** A `p` line points within the spec set, or
  declares a project-collection target, through the target list its marker carries after its id
  part: one space, `>`, then one or more targets separated by commas with
  no spaces, before the closing `}`, as in
  `{#p-xxxxxx >specs/build.md#build-and-test,s-aaaaaa}`.
* {#s-en1xk7 <arch} A target is a line id of any type, a spec path optionally followed by `#` and
  a heading slug, or a parent-relative project-collection path.
* {#s-swch4h <arch}
  A heading slug is formed by lowercasing the heading text, replacing each run
  of characters other than letters or digits with one `-`, and removing a
  leading or trailing `-`.
* {#s-m176ue <arch} The target list is part of the marker, not of the line's text, so it never changes the line's hash.




* {#s-9zllrl <arch,m-tpuy30} A parent-relative collection target has
  exactly one `*` path segment, and that segment is the only wildcard; its
  final two path segments are `*` and `spec` or `specs`. Every path segment
  before `*` is non-empty.
* {#s-rrjuyz <arch} A matching directory is a child project's named spec
  directory when its root `concord.json` selects that directory through
  `spec_directories`, or omits `spec_directories` when the directory is the
  default `specs/` root, and the directory contains at least one `.md` spec
  file.
* {#s-df9lk4 <arch} A match without the child project's settings file or
  without a spec file is reported as a dangling target in (22), while a
  collection with no matches is valid.
  {#s-x1kbkj <arch,m-tpuy30} The collection discovers child
  spec paths but does not add their statements to the parent project's map
  or resolve any child link; each child project runs and gates its own map.
  {#s-w75973 <arch} A `p`
  line with no target list, a target list on a marker of any type other
  than `p`, an empty target, and a target in none of the forms above are
  malformed, each reported in (6). An `i` marker carries no target list.
### Code references




* {#s-5i9gec <arch,m-r3llz8} **Implementation reference.** `@implements s-xxxxxx@hhhhhhh` names one statement implemented by an implementation file; it resolves when the id names exactly one `s` line and the recorded hash matches.
* {#s-50dzy6 <arch,m-r3llz8} **Legacy test-file reference.** `@tested-by <path>` in an implementation file names a project-relative test file; it resolves when the path names exactly one test file the project declares. It remains accepted for backward compatibility and is reported for refinement because it does not identify a specific test unit.
* {#s-xnjvmq <m-gd4p2n,m-crpm38} **Stable test-unit reference.** `@tested-by #ut-xxxxxx` names a unit test, and `@tested-by #it-xxxxxx` names an integration test, without naming its file or location. Either resolves only when exactly one test unit carries the id and its effective `@proves` links prove at least one statement implemented by the code region that owns the reference. The identity remains unchanged when the test's name, file or source lines change.
* {#s-5pn25t <m-c7c59d} **Legacy stable test reference.** During migration, `@tested-by #t-xxxxxx` names a legacy test unit.
* {#s-se9cfh <m-c7c59d} A legacy `@tested-by #t-xxxxxx` reference resolves only when exactly one legacy test marker carries that id.
* {#s-jn9ps5 <m-c7c59d} A legacy `#t-` test identity remains readable until its marker is explicitly classified and migrated.

* {#s-3uwmnn <m-x6ducn} **Legacy location-based test-unit reference.** `@tested-by <path>#tu-<hash>` names a parsed test call by its former path-and-line-derived id. It remains readable during migration, resolves only when that old identity names exactly one current test unit, and is listed as a legacy reference until `concord remap` replaces it with the unit's `@tested-by #ut-xxxxxx` or `@tested-by #it-xxxxxx` reference.
* {#s-bqioq5 <arch,m-r3llz8} **Hand-check reference.** `@checks i-xxxxxx@hhhhhhh` in an implementation file names an interactive check that the file supports; it resolves when the id names exactly one `i` line and its recorded hash matches.

### Implementation-group identity markers

* {#s-mhktj1 <m-msemdh,m-0ctk3u} Each logical group of one or more `@implements` references has exactly one persistent implementation-group identity, written as a standalone language comment `#im-<8 lowercase hexadecimal characters>` immediately after the complete contiguous directive group that contains those references, at the same indentation. The complete group includes adjacent `@tested-by` and `@checks` directives. The marker belongs to that preceding group; it is metadata, not a directive or source line in the group's owned region.
* {#s-ovfhvf <m-msemdh} A persistent implementation-group identity is generated once from the group's project-relative creation path and source location together with a cryptographic nonce, then stored in its `#im-` marker. Once stored, its value is independent of the group's path, line range, scope, and source contents; moving or editing the group leaves the ID unchanged when the marker moves with it.
* {#s-coib03 <m-msemdh} The marker does not open, close, split, extend, or otherwise change the `@implements` group or its source scope. Readers ignore it when determining directive-group boundaries and source ownership. It must be in a comment position recognized by the target's language reading.
* {#s-zby0sx <m-msemdh,m-0ctk3u} A `.concord` sidecar may carry `#im-` identity markers as insertion-only diff additions immediately after their corresponding complete virtual directive group, including adjacent `@tested-by` and `@checks` directives. The marker maps to no target source line and does not change the target's line numbers or the group's scope. A legacy directive-list sidecar associates its marker with its single file-wide `@implements` group.
* {#s-0hpg5i <m-msemdh} `#im-?` is a placeholder for a new implementation-group identity. `concord remap` generates an eight-character lowercase hexadecimal id from the group's project-relative creation location and a fresh cryptographic nonce, retries if that id already exists, and writes the resulting `#im-` marker beside the group. After migration is recorded, remap also assigns and writes an ID for every new unmarked group. Later remap runs preserve every valid stored implementation-group id.
* {#s-1829aw <m-msemdh} The checker associates an implementation-group marker only with the immediately preceding `@implements` group at the same indentation and with no intervening blank line or unrelated source line. Every present marker must associate with exactly one group, and every group must have at most one marker. A duplicate id, multiple markers for one group, malformed marker, or marker that associates with zero or multiple groups is reported and refuses validation. After `implementation_identity_version: 1` is recorded in `concord.json`, a group without a marker is also reported and refuses validation; before migration, an unmarked group remains readable with its legacy location-derived identity.
* {#s-w9e7ta <m-msemdh} During migration, an implementation group without a stored id remains readable with its former location-derived identity, computed as the first eight lowercase hexadecimal characters of SHA-256 over `<project-relative-path>:L<first>-L<last>` or `<project-relative-path>:whole-file`. `concord remap --migrate-implementation-identities` writes that exact current id beside every such group before any source movement or line changes, preserves every existing stored id, and records migration completion as `implementation_identity_version: 1` in the root `concord.json`. The migration command refuses to write if an existing group identity is duplicated or malformed.
* {#s-e86s05 <m-msemdh} A location-derived identity shown for an unmigrated group is compatibility-only; it is not treated as a stored identity after the group moves or changes scope. The explicit migration records every current identity before such edits can occur.

### Test identity markers

* {#s-ai27le <m-gd4p2n,m-crpm38,arch} A unit-test identity marker is `{#ut-xxxxxx}` and an integration-test identity marker is `{#it-xxxxxx}`, where each six-character id body is lowercase letters or digits. These are explicit stable identities, not synthetic ids, spec line types, proof directives or test names. Each parsed test unit has exactly one matching marker at the marker location defined and recognized by its language reading, in a comment position that reading supports. For JavaScript, the marker may prefix the test call as `/* {#ut-xxxxxx} */ test( "does a thing", () => {} );`. A test language reading that cannot carry the marker inline may use a `.concord` insertion diff with the standalone marker immediately before that declaration; Concord associates that virtual marker with the following test call.

* {#s-8zibli <m-gd4p2n,m-crpm38} A test marker's identity is the id written in the marker, not its file, line, name, declaration text or test-framework nesting. Moving or editing the test preserves its id when the marker moves with it. A copied test must receive a newly assigned id.




* {#s-gkuiyl <m-c7c59d} When `concord remap` migrates a legacy `#t-` marker, it updates every resolvable reference to that test identity.

* {#s-r7jx8p <m-c7c59d} For a legacy `#t-<id>` marker with no explicit `kind` attribute, `concord remap` uses only resolving `@tested-by` links as kind evidence: exactly one distinct implementation region in exactly one inferred module is sufficient for `#ut-`.
* {#s-3s9zlj <m-c7c59d} For a legacy `#t-<id>` marker with no explicit `kind` attribute, multiple implementation regions or modules in resolving `@tested-by` links are sufficient for `#it-`.


* {#s-8yqeh5 <m-c7c59d} Test names, source location and file names never determine the kind of a legacy test identity.



* {#s-43pn5l <m-c7c59d} An `@proves` group applies each of its resolved statements to every parsed unit or integration test whose source range overlaps the group; one group may therefore prove multiple `#ut-` and `#it-` identities.
* {#s-vxxg6o <m-c7c59d} `@proves` groups have no separate `#pf-` identity; each proof relationship points directly from an overlapping `#ut-` or `#it-` test to the statements named by the group.
* {#p-vtttdb >s-ndiby3,s-x8xwmn} Test-unit cardinality and integration-test scope are specified under Test identity markers.
* {#s-y79rfg <arch,m-itacmk} A legacy `#t-` test identity without enough evidence to choose a current kind remains readable for backward-compatible reference resolution and is reported as unclassified; it is not unit-test coverage evidence or input to unit-test module-independence analysis.



* {#s-x8xwmn <arch,m-itacmk} An `#it-` integration test may prove statements implemented by multiple implementation regions in one or more inferred modules and may be linked by those regions. Its links remain valid evidence of integration behavior but do not satisfy any implementation region's required unit-test coverage.
* {#s-xx7u73 <arch,m-itacmk} Concord reports a `#ut-` unit test that links to no implementation region, more than one distinct implementation region, or an implementation region with no unique module as a test-kind validation error; an `#it-` integration test is not subject to those cardinality rules.
* {#s-5hx2m3 <arch,m-itacmk} `concord remap` preserves the identity prefix when it assigns a placeholder test id or refreshes references. A current identity sidecar may carry `{#ut-xxxxxx}` or `{#it-xxxxxx}` immediately before its test declaration; legacy sidecars may carry `#t-` with a kind attribute until migrated.
* {#s-7tlfzo <arch,m-r3llz8,m-s984lp,m-2xr2e6} **Header groups.** An initial contiguous group of one or more `@implements`, `@tested-by` or `@checks` directives at the top of an implementation file applies file-wide. A blank line or intervening non-directive comment ends the header group; subsequent directive groups are body groups, including before the first source statement. Once a body group starts, later groups remain body groups.
* {#s-fbqdbv <arch,m-qu5x9t,m-wacjw4,m-s984lp,m-2xr2e6} **Source groups.** A body group of one or more directives of the same relationship type (`@implements`, `@tested-by` or `@checks`) applies to the source region after the group through the line before the next group of that type at the same or a lesser indentation, or the end of file. Groups at deeper indentation add their links to the enclosing groups; a group at the same indentation replaces that level and closes deeper groups. Tabs advance to the next column divisible by eight when comparing indentation. Other relationship types do not end a group's region. Each group resolves its own links independently, so the same link may be named by several groups in one file.
  {#s-lm68rf <arch,m-qu5x9t,m-s984lp,m-2xr2e6} The effective links for a source line are the union of active enclosing groups and the file-wide header group of that relationship type.
* {#s-dkjdl0 <arch,m-2xr2e6} In a supported implementation-comment position, a comment whose text begins `@implements`, `@tested-by` or `@checks` is read as a directive even when the rest of its text is malformed.

* {#s-gkhfa4 <arch,m-2xr2e6} **Region references.** `@tested-by` and `@checks` references are valid in both header and body groups. A modern `@tested-by` link names one test unit whose effective proofs overlap statements implemented by its owned code region; a legacy path-only `@tested-by` link names a test file for backward compatibility and is reported for refinement. A resolving `@checks` link names an interactive check supported by its owned code region.
* {#s-d4b5k9 <arch,m-z2a132} **Specific tests are preferred.** Each implemented code region should name the individual test unit that verifies it, using a body group placed immediately before that region. A top-of-file group with a test-unit reference is valid only when that single test unit proves every specification statement implemented in the file. A legacy path-only reference in a header remains valid for compatibility but is discouraged; projects should retain it only when the named test file's tests collectively verify every specification statement implemented in the file and refinement cannot identify a narrower valid relationship.
  {#s-bw4530 <arch} Each malformed, misplaced, unresolved or stale reference is an entry of (33), naming the implementation file, the directive line, the owned source range when available, the reference as written and the problem.
* {#s-0hg5qn <arch} In a JavaScript or TypeScript implementation file whose first line opens `#!`, that line is part of the header and does not end it.
* {#s-tgl5ly <arch} The JavaScript reading recognizes an otherwise extensionless file whose first line is `#!/usr/bin/env node` as JavaScript, so its source groups and directives are parsed using JavaScript rules.
* {#s-rv4wbq <arch,m-r3llz8} JavaScript, TypeScript, Rust, CSS and HTML implementation files use the comment syntax of their declared language reading; no directive inside a string, literal or block comment is read unless that language's reading expressly accepts it.
* {#p-38eqyz >specs/artifact-model.md#statements-that-describe-a-test} A test file may
  carry an implementation reference for a statement that describes a test,
  at the test rather than in its header.
* {#s-gueyj8 <m-k55xs4} **Dangling pointers.** Beside the other lists Concord
  reports (22) each target that does not resolve, naming the spec, the
  line, the pointer's id, the target and why. {#s-6ls2oh <arch} With no argument
  it reports (22) over the whole tree and exits 0; with a spec path it
  reports (22) for that spec's pointers and exits non-zero when it holds
  an entry, whether or not the spec is complete.

### Sidecar files






* {#d-049ten <m-sjwtwk,m-z254i5} **Sidecar file** — a file named by appending `.concord` to an implementation artifact's path, in the same directory, that describes virtual Concord directive lines inserted into the artifact without changing it.
* {#s-pkmrq7 <m-sjwtwk} **Name and place.** For an artifact `assets/picture.json`, its sidecar is `assets/picture.json.concord` beside it. Concord discovers sidecars at any depth under the configured `read_directories`, outside ignored directories, whether or not `.concord` is a configured language extension.
* {#s-yecw0i <m-sjwtwk,m-z254i5,m-diijit} **Contents.** A sidecar may be a unified diff that inserts Concord directive lines at locations in its target, using context lines only to locate insertions; it may not remove or change target content. It may also use the legacy directive-list format, with one directive per nonblank line. Legacy lists are normalized in memory to a synthetic diff inserting the directives at the start of the target.
* {#s-fh39a3 <arch,m-6xfc3x} A diff sidecar names its target in matching `---` and `+++` headers and contains insertion-only unified-diff hunks. The hunks apply exactly, without fuzz; additions are Concord directive lines and context lines must match the target. A `\\ No newline at end of file` marker is valid only immediately after the final context or addition line of a hunk when that line represents the final file line without a line terminator; an orphaned, repeated or misplaced marker makes the patch malformed. A stale, ambiguous, malformed or modifying patch is reported and contributes no references.
* {#s-i13kgq <arch,m-z254i5,m-g3gzui} A legacy directive list is converted to a synthetic insertion hunk at the start of the target. Its `@implements`, `@tested-by`, `@checks` and `@follows` directives retain their current file-wide meaning.
* {#s-wt7bpq <arch,m-6xfc3x,m-2xr2e6} A diff sidecar may place `@implements`, `@tested-by` and `@checks` groups at body locations and uses the same indentation and region rules as inline code relationships. For a test target whose reading cannot carry identity markers inline, the diff may instead add a standalone `#ut-` or `#it-` identity marker immediately before the test declaration. Concord associates that virtual marker with the following test call. An implementation sidecar carries a persistent `#im-` marker as a standalone addition immediately after its `@implements` group; the marker maps to no target line and does not change scope. Sidecar additions are Concord metadata and need not form valid source-language syntax; the target is never edited.
* {#s-473kbr <arch} Each malformed or misplaced line in a read sidecar contributes exactly one code-reference finding, regardless of how many parsing paths recognize it.
* {#s-h9tc2m <m-sjwtwk} **Artifact content hash.** The implementation content hash for an artifact read through its sidecar is computed from the artifact's raw bytes, without language normalization; changing any byte in the artifact changes the hash, while changing only the sidecar does not change the artifact content hash.

* {#s-k3sml3 <m-sjwtwk} **Stale references.** A change to a referenced statement or interactive check makes the corresponding sidecar reference stale under the same rules as an inline implementation reference. The stale-reference report names the sidecar path and line; the artifact remains the implementation target.

### Definitions

* {#s-bmgkci <m-k55xs4} **Terms.** A `d` line defines a term: its text opens
  with the term in `**` bold and the rest is the term's meaning, as in
  `{#d-xxxxxx} **Concord** — the linking framework …`. {#s-fgmj0s <arch} The
  term is the bold span's text, trimmed, with one trailing `.` or `:`
  removed; the meaning is the text after the bold span, with leading
  whitespace and punctuation removed. {#s-irjox3 <arch} A definition whose text
  does not open with a bold span, or whose term or meaning is empty, is
  malformed, reported in (6). {#s-atk0wi <arch} Two definitions whose terms
  match ignoring case once a leading `The`, `A` or `An`, in any case, and
  the whitespace after it are removed from each, in one spec or in two,
  are duplicate terms, each reported in (6) naming the other.
* {#s-ly5nn3 <arch} **A term is used** when it appears, matched ignoring case,
  in the text of any block of any spec other than its own definition,
  outside code spans and fenced code blocks, with no letter or digit
  directly before it and none directly after it but one optional `s`.
  {#s-m5k9wy <arch} Beside the other lists Concord reports (23) each definition
  whose term is not used, naming the spec, the line, the id and the term.
  {#s-c05xna <arch} A definition is valid when it is well formed, its term is
  no duplicate, and its term is used.

### Motives

* {#s-jvsu3w <m-k55xs4} **Motives.** An `m` line is a motive: a ruling or goal
  of the CEO's quoted verbatim, a reason, or a claim that something is
  absent, carried out by the lines derived from it. 
* {#s-ieouo3 <m-fs0ztp} **Self-contained motives.** A motive states its
  complete intent without requiring the reader to recover a pronoun,
  ellipsis, comparison, or other referent from prior conversation or from a
  machine-authored artifact. When a human utterance relies on context, retain
  its exact words in the motive and include the identified referent in the
  recorded motive so the intent can be understood on its own. The original
  wording remains verbatim within that record. Do not invent a referent; when
  the source context does not establish one, preserve the original motive and
  report it as requiring human clarification before deriving active statements
  from it.
* {#s-wc98ss <arch} **Rulings outside motives.** A ruling label is the text
  `RULING (CEO)` or `RULING (architect)`. A text holds a ruling when it
  holds a ruling label outside code spans, wherever it sits, or when it
  opens, after nothing but `*` characters and whitespace, with a backtick
  code span whose whole content is a ruling label. Beside the other lists
  Concord reports (25) each line of any type but `m` whose text holds a
  ruling, naming the spec, the line, the id and whether the line's text
  opens with it. {#s-72fjkw <arch} (25) also names each block, in any
  section, exempt or not, whose text before its first marker, or whose
  whole text when it holds none, holds a ruling, naming the spec, the line
  and the word `unmarked`. {#s-263wnp <arch,m-k55xs4} (25) also names each `m`
  line whose text holds a ruling labelled `RULING (architect)` and whose
  root list does not hold `arch`, saying that its root list lacks `arch`.
  {#s-dila0o <arch} (25) never changes the exit code.

### Guidance

* {#s-m4hujx <m-k55xs4} **Guidance.** A `g` line is an instruction on how the
  system is built or worked on: coding style, how tests are written, how
  agents deal with the CEO.
* {#s-w2zn7d <m-xjun0a} **Audiences.** A `g` line's marker carries an audience
  list after its id part and its root list: one space, `for=`, then one
  or more labels separated by commas with no spaces, before the closing
  `}`, as in `{#g-xxxxxx <arch for=fixer,architect}`; a label is one or
  more lowercase letters, digits or `-`. {#s-johg6m <arch} A `g` line with no
  audience list, an audience list on a marker of any other type, an empty
  label, a label in any other form and a label written twice are
  malformed, each reported in (6). {#s-yyli5x <arch} The audience list is part
  of the marker, not of the line's text, so it never changes the line's
  hash. {#s-trjdbr <m-xjun0a} A guidance line's area is the spec holding it, so
  the guidance for one audience in one area is the `g` lines of one spec
  whose audience list holds that label.
* {#s-k4mfcb <m-xjun0a} **Delivered by prompt.** A `g` marker may carry, after
  its audience list, one space and `via=prompt` directly before its
  closing `}`, as in `{#g-xxxxxx <arch for=architect via=prompt}`: the
  guidance reaches its audience in the prompts its agents are given, and
  no test or code cites it. {#s-y1fknl <arch} The flag is part of the marker, not
  of the line's text, so adding or removing it never changes the line's
  hash. {#s-5ljuu2 <arch} A `via=` on a marker of any type but `g`, one whose
  value is not `prompt`, and one before the audience list are malformed,
  each reported in (6).
* {#s-aw5cvb <m-k55xs4} **Guidance references.** Tests and code cite the
  guidance they follow with a guidance reference: a `//` line comment
  whose whole text, after optional leading whitespace, is
  `// @follows g-xxxxxx@hhhhhhh`, the guidance id, `@` and the seven
  lowercase hexadecimal characters of its hash as the citer recorded it,
  or the same text inside one `/* */` comment on one line.
  {#p-2f4a6c >specs/guidance-reference-analysis.md} Guidance reference source parsing and resolution.
* {#s-b05h80 <arch} A guidance reference resolves when it is well formed and
  names a `g` line held by exactly one marker; it is stale when its
  recorded hash differs from that line's current hash.
* {#s-1xpgsb <arch} **The guidance query.** `--guidance` is a query form. It
  prints every guidance line, grouped by spec, with its line, id,
  audience labels and opening words, then one line per guidance reference naming it, giving
  the file, the line and whether it is stale, and exits 0.
  {#s-3g9qus <arch} It writes nothing. {#s-v5vfac <arch} It prints `via=prompt`
  beside the audience labels of a line that carries it.
  {#s-zi228u <arch,m-xjun0a} Given `--for <label>` after it, the query prints only
  the guidance lines whose audience list holds that label, each with its whole
  normalised text in place of its opening words, so the main thread can put
  them in an agent's prompt as printed. {#s-prcyne <arch,m-xjun0a} With
  `--for`, the query prints no guidance reference line (no file, line or
  stale mark) and nothing else but the selected lines and their spec
  groupings.
* {#s-zge4f6 <arch,m-b4h874} `query --guidance` accepts `--for <label>` only immediately after `--guidance` and only with one nonempty label; otherwise it prints query usage to standard error, loads no project data and exits 2.

### Retyping a spec



### Queries and exits across types

* {#s-kz8d46 <arch} `--hash <id>` answers for a line of any type.
* {#s-o4q3m9 <arch,m-tpuy30} `--sid <id>` on a non-statement line prints
  that line's specification path, line number and type, then exits 0.
* {#s-vh5sez <arch,m-tpuy30} `--sid <id>` on a pointer line prints each
  target and whether it resolves.
* {#s-4c6s2h <arch,m-tpuy30} For a project-collection target, `--sid <id>`
  prints every discovered child specification path.
* {#s-67viow <arch,m-tpuy30} `--sid <id>` on a definition line prints the
  defined term and the specification path and line number of each block that
  uses it.
* {#s-l1rarj <arch,m-tpuy30} `--sid <id>` on a motive line prints the
  information that `--root <id>` prints for that motive.
* {#s-ojtgvf <arch,m-tpuy30} `--sid <id>` on an interactive-check line
  prints its status and every record that names it.
* {#s-cvfgqg <arch,m-tpuy30} `--sid <id>` on a guidance line prints each
  guidance reference that names it and whether that reference is stale.
* {#s-xuw25u <arch} **Complete specs.** In a complete spec, (23) and (24)
  entries for its lines are completeness failures, reported in (10); with
  its path the run exits non-zero on them. In a spec that is not complete
  they never change the exit code.

## Dependencies

* {#p-1ou83q >specs/artifact-model.md} `specs/artifact-model.md`, the core of Concord:
  markers, statements, roots, links and owners. A section this spec cites
  by name with no file is a section of `specs/artifact-model.md` or of this
  spec.
* {#p-mbhkb1 >specs/human-checks.md} `specs/human-checks.md`,
  the `i` lines and the CEO's worklist of hand checks.
