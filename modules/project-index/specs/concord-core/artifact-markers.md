# Artifact Markers

Statement ids: complete



{#s-0hg5qn <arch} In a JavaScript or TypeScript implementation file whose first line opens `#!`, that line is part of the header and does not end it.
* {#s-1829aw <m-msemdh} The checker associates an implementation-group marker only with the immediately preceding `@implements` group at the same indentation and with no intervening blank line or unrelated source line. Every present marker must associate with exactly one group, and every group must have at most one marker. A duplicate id, multiple markers for one group, malformed marker, or marker that associates with zero or multiple groups is reported and refuses validation. After `implementation_identity_version: 1` is recorded in `concord.json`, a group without a marker is also reported and refuses validation; before migration, an unmarked group remains readable with its legacy location-derived identity.
* {#s-3uwmnn <m-x6ducn} **Legacy location-based test-unit reference.** `@tested-by <path>#tu-<hash>` names a parsed test call by its former path-and-line-derived id. It remains readable during migration, resolves only when that old identity names exactly one current test unit, and is listed as a legacy reference until `concord remap` replaces it with the unit's `@tested-by #ut-xxxxxx` or `@tested-by #it-xxxxxx` reference.
* {#s-43pn5l <m-c7c59d} An `@proves` group applies each of its resolved statements to every parsed unit or integration test whose source range overlaps the group; one group may therefore prove multiple `#ut-` and `#it-` identities.
* {#s-473kbr <arch} Each malformed or misplaced line in a read sidecar contributes exactly one code-reference finding, regardless of how many parsing paths recognize it.

* {#s-50dzy6 <arch,m-r3llz8} **Legacy test-file reference.** `@tested-by <path>` in an implementation file names a project-relative test file; it resolves when the path names exactly one test file the project declares. It remains accepted for backward compatibility and is reported for refinement because it does not identify a specific test unit.
* {#s-5i9gec <arch,m-r3llz8} **Implementation reference.** `@implements s-xxxxxx@hhhhhhh` names one statement implemented by an implementation file; it resolves when the id names exactly one `s` line and the recorded hash matches.
* {#s-5pn25t <m-c7c59d} **Legacy stable test reference.** During migration, `@tested-by #t-xxxxxx` names a legacy test unit.
{#s-7h4j0s <m-k55xs4,m-tpuy30} **Target lists.** A `p` line points within the spec set, or
  declares a project-collection target, through the target list its marker carries after its id
  part: one space, `>`, then one or more targets separated by commas with
  no spaces, before the closing `}`, as in
  `{#p-xxxxxx >specs/build.md#build-and-test,s-aaaaaa}`.
* {#s-7tlfzo <arch,m-r3llz8,m-s984lp,m-2xr2e6} **Header groups.** An initial contiguous group of one or more `@implements`, `@tested-by` or `@checks` directives at the top of an implementation file applies file-wide. A blank line or intervening non-directive comment ends the header group; subsequent directive groups are body groups, including before the first source statement. Once a body group starts, later groups remain body groups.
* {#s-p3w9kd <m-s9q4bc} A standalone recognized source comment whose content, after comment delimiters and surrounding whitespace are removed, is exactly `@------` is a header separator. It is an ordinary non-directive comment: it ends initial header-group recognition and separates adjacent directive groups, while later relationships use the ordinary indentation and source-region rules.
{#s-8zibli <m-gd4p2n,m-crpm38} A test marker's identity is the id written in the marker, not its file, line, name, declaration text or test-framework nesting. Moving or editing the test preserves its id when the marker moves with it. A copied test must receive a newly assigned id.




* {#s-atk0wi <arch} Two definitions whose terms
  match ignoring case once a leading `The`, `A` or `An`, in any case, and
  the whitespace after it are removed from each, in one spec or in two,
  are duplicate terms, each reported in (6) naming the other.
{#s-b05h80 <arch} A guidance reference resolves when it is well formed and
  names a `g` line held by exactly one marker; it is stale when its
  recorded hash differs from that line's current hash.
{#s-bqioq5 <arch,m-r3llz8} **Hand-check reference.** `@checks i-xxxxxx@hhhhhhh` in an implementation file names an interactive check that the file supports; it resolves when the id names exactly one `i` line and its recorded hash matches.

### Implementation-group identity markers

* {#s-bw4530 <arch} Each malformed, misplaced, unresolved or stale reference is an entry of (33), naming the implementation file, the directive line, the owned source range when available, the reference as written and the problem.
* {#s-c05xna <arch} A definition is valid when it is well formed, its term is
  no duplicate, and its term is used.

### Motives

* {#s-coib03 <m-msemdh} The marker does not open, close, split, extend, or otherwise change the `@implements` group or its source scope. Readers ignore it when determining directive-group boundaries and source ownership. It must be in a comment position recognized by the target's language reading.
* 
* {#s-e86s05 <m-msemdh} A location-derived identity shown for an unmigrated group is compatibility-only; it is not treated as a stored identity after the group moves or changes scope. The explicit migration records every current identity before such edits can occur.

### Test identity markers

{#s-gkhfa4 <arch,m-2xr2e6} **Region references.** `@tested-by` and `@checks` references are valid in both header and body groups. A modern `@tested-by` link names one test unit whose effective proofs overlap statements implemented by its owned code region; a legacy path-only `@tested-by` link names a test file for backward compatibility and is reported for refinement. A resolving `@checks` link names an interactive check supported by its owned code region.
{#s-jn9ps5 <m-c7c59d} A legacy `#t-` test identity remains readable until its marker is explicitly classified and migrated.


* {#s-k3sml3 <m-sjwtwk} **Stale references.** A change to a referenced statement or interactive check makes the corresponding sidecar reference stale under the same rules as an inline implementation reference. The stale-reference report names the sidecar path and line; the artifact remains the implementation target.

### Definitions

* {#s-lm68rf <arch,m-qu5x9t,m-s984lp,m-2xr2e6} The effective links for a source line are the union of active enclosing groups and the file-wide header group of that relationship type.
* {#s-pkmrq7 <m-sjwtwk} **Name and place.** For an artifact `assets/picture.json`, its sidecar is `assets/picture.json.concord` beside it. Concord discovers sidecars at any depth under the configured `read_directories`, outside ignored directories, whether or not `.concord` is a configured language extension.
* 
* 
* 
* 
* {#s-rmpj20 <arch} **Retyped references.** A reference is a root reference, a
  pointer target, a test link, an implementation reference, a test-file reference, a hand-check reference or a guidance reference. A reference naming
  an id that no marker holds, while exactly one marker holds its body
  under another type letter, is retyped: it does not resolve, and every
  list naming it gives the id it now has. 
  

* {#s-rrjuyz <arch} A matching directory is a child project's named spec
  directory when its root `concord.json` selects that directory through
  `spec_directories`, or omits `spec_directories` when the directory is the
  default `specs/` root, and the directory contains at least one `.md` spec
  file.
* {#s-se9cfh <m-c7c59d} A legacy `@tested-by #t-xxxxxx` reference resolves only when exactly one legacy test marker carries that id.
* {#s-vxxg6o <m-c7c59d} `@proves` groups have no separate `#pf-` identity; each proof relationship points directly from an overlapping `#ut-` or `#it-` test to the statements named by the group.
{#s-xnjvmq <m-gd4p2n,m-crpm38} **Stable test-unit reference.** `@tested-by #ut-xxxxxx` names a unit test, and `@tested-by #it-xxxxxx` names an integration test, without naming its file or location. Either resolves only when exactly one test unit carries the id and its effective `@proves` links prove at least one statement implemented by the code region that owns the reference. The identity remains unchanged when the test's name, file or source lines change.

{#s-y79rfg <arch,m-itacmk} A legacy `#t-` test identity without enough evidence to choose a current kind remains readable for backward-compatible reference resolution and is reported as unclassified; it is not unit-test coverage evidence or input to unit-test module-independence analysis.



* {#s-dkjdl0 <arch,m-2xr2e6} In a supported implementation-comment position, a comment whose text begins `@implements`, `@tested-by` or `@checks` is read as a directive even when the rest of its text is malformed.

{#s-5hx2m3 <arch,m-itacmk} `concord remap` preserves the identity prefix when it assigns a placeholder test id or refreshes references. A current identity sidecar may carry `{#ut-xxxxxx}` or `{#it-xxxxxx}` immediately before its test declaration; legacy sidecars may carry `#t-` with a kind attribute until migrated.
* {#s-fh39a3 <arch,m-6xfc3x} A diff sidecar names its target in matching `---` and `+++` headers and contains insertion-only unified-diff hunks. The hunks apply exactly, without fuzz; additions are Concord directive lines and context lines must match the target. A `\\ No newline at end of file` marker is valid only immediately after the final context or addition line of a hunk when that line represents the final file line without a line terminator; an orphaned, repeated or misplaced marker makes the patch malformed. A stale, ambiguous, malformed or modifying patch is reported and contributes no references.
* {#s-i13kgq <arch,m-z254i5,m-g3gzui} A legacy directive list is converted to a synthetic insertion hunk at the start of the target. Its `@implements`, `@tested-by`, `@checks` and `@follows` directives retain their current file-wide meaning.





* {#s-x8xwmn <arch,m-itacmk} An `#it-` integration test may prove statements implemented by multiple implementation regions in one or more inferred modules and may be linked by those regions. Its links remain valid evidence of integration behavior but do not satisfy any implementation region's required unit-test coverage.

* {#s-xt2qjj <arch} **Only statements are proved.** A test link naming a line of
  any type but `s` does not resolve, and (8) names the type it names.
  