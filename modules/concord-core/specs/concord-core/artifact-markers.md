# Artifact Markers

Statement ids: complete


* {#s-0hpg5i <m-msemdh} `#im-?` is a placeholder for a new implementation-group identity. `concord remap` generates an eight-character lowercase hexadecimal id from the group's project-relative creation location and a fresh cryptographic nonce, retries if that id already exists, and writes the resulting `#im-` marker beside the group. After migration is recorded, remap also assigns and writes an ID for every new unmarked group. Later remap runs preserve every valid stored implementation-group id.
* {#s-1jdhhf <arch} `--candidates` on a line that is not a statement names the
  problem on stderr, prints nothing on stdout and exits non-zero.

## Line types

### Pointers


{#s-3g9qus <arch} It writes nothing. 
* {#s-3s9zlj <m-c7c59d} For a legacy `#t-<id>` marker with no explicit `kind` attribute, multiple implementation regions or modules in resolving `@tested-by` links are sufficient for `#it-`.


* {#s-41v1mp <arch} So a line changes type by a
  change of the letter in its marker alone: its body, text, hash, root
  list and stamps stay as they were.
* {#s-4c6s2h <arch,m-tpuy30} For a project-collection target, `--sid <id>`
  prints every discovered child specification path.
* {#s-67viow <arch,m-tpuy30} `--sid <id>` on a definition line prints the
  defined term and the specification path and line number of each block that
  uses it.
* {#s-6ls2oh <arch} With no argument
  it reports (22) over the whole tree and exits 0; with a spec path it
  reports (22) for that spec's pointers and exits non-zero when it holds
  an entry, whether or not the spec is complete.

### Sidecar files







{#s-8yqeh5 <m-c7c59d} Test names, source location and file names never determine the kind of a legacy test identity.



* {#s-ahh18p <m-fs0ztp} **Statement granularity.** Each `s` line states one
  coherent, independently testable obligation: one behavior or condition
  whose satisfaction can be decided from its own expected outcome. A line
  that joins independently satisfiable obligations is too broad and must be
  split into separate statements, one per obligation. Multiple sentences may
  express one obligation; sentence count alone does not determine granularity.
  Each independently verifiable aspect of a motive or requirement has its own
  statement, so implementation and proof links can identify which aspects they
  cover.
* {#s-cvfgqg <arch,m-tpuy30} `--sid <id>` on a guidance line prints each
  guidance reference that names it and whether that reference is stale.
{#s-dila0o <arch} (25) never changes the exit code.

### Guidance

* {#s-gkuiyl <m-c7c59d} When `concord remap` migrates a legacy `#t-` marker, it updates every resolvable reference to that test identity.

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

{#s-kz8d46 <arch} `--hash <id>` answers for a line of any type.
* {#s-l1rarj <arch,m-tpuy30} `--sid <id>` on a motive line prints the
  information that `--root <id>` prints for that motive.
* {#s-m4hujx <m-k55xs4} **Guidance.** A `g` line is an instruction on how the
  system is built or worked on: coding style, how tests are written, how
  agents deal with the CEO.
* {#s-m5k9wy <arch} Beside the other lists Concord reports (23) each definition
  whose term is not used, naming the spec, the line, the id and the term.
  {#s-o4q3m9 <arch,m-tpuy30} `--sid <id>` on a non-statement line prints
  that line's specification path, line number and type, then exits 0.
* {#s-ojtgvf <arch,m-tpuy30} `--sid <id>` on an interactive-check line
  prints its status and every record that names it.
* {#s-ovfhvf <m-msemdh} A persistent implementation-group identity is generated once from the group's project-relative creation path and source location together with a cryptographic nonce, then stored in its `#im-` marker. Once stored, its value is independent of the group's path, line range, scope, and source contents; moving or editing the group leaves the ID unchanged when the marker moves with it.
* {#s-prcyne <arch,m-xjun0a} With
  `--for`, the query prints no guidance reference line (no file, line or
  stale mark) and nothing else but the selected lines and their spec
  groupings.
{#s-xoicck <m-cef4cf} For a legacy `#t-<id>` marker with no explicit `kind` attribute, `concord remap` uses only resolving `@tested-by` links as kind evidence: exactly one distinct implementation region permits `#ut-`; multiple distinct implementation regions permit `#it-`. With no resolving link or with unresolved or conflicting evidence, it preserves the marker and references and reports that a human must classify the test; it never infers kind from test names, source location, or file names.
* {#s-trjdbr <m-xjun0a} A guidance line's area is the spec holding it, so
  the guidance for one audience in one area is the `g` lines of one spec
  whose audience list holds that label.
{#s-vh5sez <arch,m-tpuy30} `--sid <id>` on a pointer line prints each
  target and whether it resolves.
* {#s-w9e7ta <m-msemdh} During migration, an implementation group without a stored id remains readable with its former location-derived identity, computed as the first eight lowercase hexadecimal characters of SHA-256 over `<project-relative-path>:L<first>-L<last>` or `<project-relative-path>:whole-file`. `concord remap --migrate-implementation-identities` writes that exact current id beside every such group before any source movement or line changes, preserves every existing stored id, and records migration completion as `implementation_identity_version: 1` in the root `concord.json`. The migration command refuses to write if an existing group identity is duplicated or malformed.

{#s-2j5nzc <m-cef4cf} An `#it-` integration test may prove statements implemented by multiple implementation regions across directory-root modules and may be linked by those regions. Its links remain valid evidence of integration behavior but do not satisfy any implementation region's required unit-test coverage.
{#s-xuw25u <arch} **Complete specs.** In a complete spec, (23) and (24)
  entries for its lines are completeness failures, reported in (10); with
  its path the run exits non-zero on them. In a spec that is not complete
  they never change the exit code.

## Dependencies

* {#s-xx7u73 <arch,m-itacmk} Concord reports a `#ut-` unit test that links to no implementation region, more than one distinct implementation region, or an implementation region with no unique module as a test-kind validation error; an `#it-` integration test is not subject to those cardinality rules.
* 
{#s-zge4f6 <arch,m-b4h874} `query --guidance` accepts `--for <label>` only immediately after `--guidance` and only with one nonempty label; otherwise it prints query usage to standard error, loads no project data and exits 2.

### Retyping a spec



### Queries and exits across types

* {#s-zi228u <arch,m-xjun0a} Given `--for <label>` after it, the query prints only
  the guidance lines whose audience list holds that label, each with its whole
  normalised text in place of its opening words, so the main thread can put
  them in an agent's prompt as printed. 

* {#s-r7jx8p <m-c7c59d} For a legacy `#t-<id>` marker with no explicit `kind` attribute, `concord remap` uses only resolving `@tested-by` links as kind evidence: exactly one distinct implementation region in exactly one inferred module is sufficient for `#ut-`.
* {#s-wc98ss <arch} **Rulings outside motives.** A ruling label is the text
  `RULING (CEO)` or `RULING (architect)`. A text holds a ruling when it
  holds a ruling label outside code spans, wherever it sits, or when it
  opens, after nothing but `*` characters and whitespace, with a backtick
  code span whose whole content is a ruling label. Beside the other lists
  Concord reports (25) each line of any type but `m` whose text holds a
  ruling, naming the spec, the line, the id and whether the line's text
  opens with it. 