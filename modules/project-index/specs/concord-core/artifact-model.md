# Artifact Model

Statement ids: complete




{#s-01nsp8 <arch,m-qu5x9t} Each `@implements` group names statements implemented by the source region it owns, except that a group in the implementation file's header names statements implemented by the whole file.
* {#s-22a0wo <m-sjwtwk} A file read through an eligible `.concord` sidecar is an implementation file for (31), (32), statement queries and implementation coverage; the implementation target is the file beside the sidecar, and the sidecar path and line locate its directives.
* {#s-381ak1 <m-oxym3o} Concord's artifact model reads Markdown under both `spec_directories` and `intent_directories`; motive markers in either location participate in the same id and root-reference index, so existing motives in spec files remain valid during migration.
* {#s-4hsltb <arch,m-6pxcni,m-2xr2e6} The command reports each implementation file with no resolving `@tested-by` reference, and each `@tested-by` reference whose named test file or test unit proves none of the statements implemented by that reference's source region.
{#s-4o88k8 <arch} Any `//` line comment whose text begins `@guards` is read as
  a guard line, well formed or not; `@guards` inside a `/* */` comment or
  a string or template literal is not.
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
{#s-bnkk62 <arch} **Where an owner line may sit.** A file-level owner line sits in the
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
* {#s-cs9i6p <arch} **Guard regions.** `@guards` groups use the same indentation-scoped region rules as `@proves`; test-framework nesting does not extend their scope. 
* {#s-dnhtza <arch} A test link naming an id held at more than one
  marker does not resolve to any of those markers.
* {#s-eawgvu <arch,m-154s6w} **Test links.** A test file may contain `@proves s-xxxxxx@hhhhhhh` directive comments. The statement id and seven-character lowercase hexadecimal hash name one specification statement. One directive names one statement. Any supported comment whose text begins `@proves` is read as a link, well formed or not; text inside strings, literals or comments the language reader does not accept is not a directive.




{#s-fiabr2 <m-e58y5d} **Implementation by a test.** A test file may carry `@implements s-xxxxxx@hhhhhhh` groups, using the same indentation-scoped region rules as `@proves`, to name test statements carried out by the regions they own; such links are test-implementation references. {#s-k3nucf <arch,m-e58y5d} Test-implementation references are read in every test file, whether or not its directory is one the project declares for reading code.
* {#s-lf00bp <m-5err3p} A link line carrying one or more spaces and `part=` after
  its hash is malformed and does not resolve, and its (8) entry says the
  same.
* {#s-m4fr78 <m-sjwtwk} A regular non-test file under a configured `read_directories` that no configured language reading recognizes as an implementation file is an implementation artifact when it has an eligible `<path>.concord` sidecar; its sidecar's valid references count for the artifact as implementation references.
* {#s-nlzsly <m-e58y5d} **With a proof.** A test-implementation group resolves when it names a valid statement and at least one discovered test call intersecting its region proves that statement through a resolving `@proves` group.
{#s-obz7rg <arch,m-e58y5d} **Region scope.** A test-implementation group applies to its owned source region, not to a test declaration or the whole file. {#s-pslzjw <arch} **Which specs own a test.** The file-level owner lines form the file's
  owner set. A block-level run forms the owner set of the call it sits
  above, and that set replaces, not adds to, the owners the call would
  otherwise have, for the call and everything nested inside it. A test's
  owners are the set of its nearest enclosing call, itself included, that
  carries a block-level run, or the file's set when none does.
{#s-sg7zoy <arch,m-e58y5d} **No `@tested-by` from a test file.** A test file is
  never an implementation file, whatever references it carries, so (32)
  never names it and no `@tested-by` reference is required of it.

* {#s-svtfjm <arch} **Backed guards.** A resolving guard line is backed when at
  least one test proves its statement through a resolving link.
* {#s-uajdrr <m-c7c59d} Every parsed test call whose source overlaps a resolving `@proves` group receives all statements named by that group; a single group can therefore prove multiple `#ut-` or `#it-` calls.
{#s-w4wun2 <arch,m-e58y5d} **Reported in (33).** A malformed, misplaced, unresolved or stale test-implementation group is an entry of (33), naming the test file, directive line, owned source range and id; {#s-xctmyf <arch} When a test call's `.each` table argument opens with a
  backtick, its first unescaped closing backtick ends the argument; if
  there is no closing backtick, the rest of the test source is part of
  the argument.
* {#s-yltboo <arch} A stale guard line still resolves, as a stale link does.

{#s-yyl1i0 <arch,m-6pxcni,m-2xr2e6} A legacy path-only `@tested-by` reference resolves only when its test file has a resolving `@proves` region for at least one statement implemented by the reference's effective source region.
* {#s-0e75fk <arch} An unbacked guard line
  counts for none of these, so the test it covers is unlinked unless
  something else links it.
* {#s-23wmhe <arch,m-r3llz8,m-2xr2e6} A modern `@tested-by` reference in an implementation file names one test unit that verifies code in the reference's owned source region. A legacy path-only reference names a test file and remains accepted for backward compatibility, but is reported in (39); either reference's owned source region is the whole file when the directive is in the header.
* {#s-3m6dwj <arch,m-r3llz8,m-2xr2e6} Each `@checks` reference in an implementation file names an interactive check supported by the reference's owned source region, or the whole file when it is in the header.
* {#s-cwbb50 <arch} An unterminated string literal in a test call's name is read as no name.
* {#s-k9c32y <arch} An unterminated bracket group while masking a test file's source extends to the end of that file; text after its opening bracket is not read as test declarations.
* {#s-ns2gme <s-62b8ec} **Names carry nothing.** The name of a test or a
  `describe` (`test`, `it`, `describe`, and their `.each`, `.only` and
  `.skip` forms) is free text: the command reads it only to name the test in
  its output and to match terms in `--candidates`, and no list, count or
  exit code of any run depends on what a name holds, whatever kebab-case
  token, backtick span or comma-separated run it opens with.
* {#s-p6dv3k <arch} A test is guarded by the union of resolving guard groups whose owned source ranges overlap its body.
* {#s-uc5ici <arch,m-6pxcni,m-2xr2e6} A stable `@tested-by #ut-` or `@tested-by #it-` reference resolves only when that exact test unit's effective `@proves` links prove at least one statement implemented by the reference's effective source region.
* {#s-z9ux9b <m-kq3ywd} Concord's artifact model reads Markdown under `spec_directories`, `intent_directories` and `guidance_directories` and indexes spec (`s`), motive (`m`) and guidance (`g`) markers in one project-wide marker and reference index; existing `g` markers under spec directories remain valid during migration.

## Test names

* {#s-dpoj4a <arch} **How a name is read.** A name is read as written in the
  source: a `.each` name with its placeholders unexpanded, and a name
  written as string literals joined by `+` as their join.
* {#s-sy7274 <arch} A `@tested-by` or `@checks` directive in a test file is
  misplaced, an entry of (33) naming the file and the line.
* {#s-ljxzt6 <m-e58y5d} A test region may both prove and implement one statement, when its effective `@proves` and `@implements` sets name the same id.
* {#s-0n3sm5 <arch,m-e58y5d} **Counted as an implementation.** A resolving
  test-implementation reference counts for its statement in (31) as a
  resolving `@implements` reference in an implementation file does, so a
  statement a test both proves and implements is named in neither (7) nor
  (31).
{#s-2l6ys1 <arch,m-r3llz8} An implementation file is a non-test code file in a directory and language the project declares for reading (`specs/concord-process.md`, The settings file).

* {#s-dssqhc <arch,m-e58y5d} a group whose region contains no test call that proves its statement says so.
* {#s-zkmk3f <arch,m-ulzcp5,m-tpuy30} A project-collection target discovers child-project spec paths.
* {#s-dugs24 <arch,m-6pxcni,m-2xr2e6} A legacy path-and-location `@tested-by <path>#tu-<hash>` reference remains readable during migration and resolves only when it identifies exactly one current test unit.
{#s-9ho983 <arch,m-e58y5d} Test-implementation groups use the same indentation rules as other source-region links.
* {#s-9wbr29 <arch,m-e58y5d} **Never a proof.** A test-implementation reference
  proves nothing and links no test: it counts for no derived owner, no
  unlinked test (21) and no completeness failure.
* {#s-8c68b8 <m-9f4e1c} Every in-scope executable code region resolves to exactly one persistent `#im-` implementation group, and every implementation group names at least one active `#s-` statement.
* {#s-c9xoyo <arch} A test link naming a derived statement is stale
  when its recorded hash differs from that statement's current hash.
* {#s-8s6i8z <arch,m-ulzcp5,m-tpuy30} The parent project map does not merge child statements or resolve child links discovered through a project-collection target.
* {#s-8usccv <arch} **Where a guard counts.** A test covered by a backed guard
  line counts as proving that line's statement for derived owners, for the
  unlinked tests (21), and for a complete spec's tests that prove none of
  its statements, and nowhere else. {#s-9eix2j <arch} **The guard line.** A test guards a statement through a
  guard line: a `//` line comment whose whole text, after optional leading
  whitespace, is `// @guards s-xxxxxx@hhhhhhh`, with one or more spaces
  after `@guards`, then the statement id, `@`, and the seven lowercase
  hexadecimal characters of the statement's hash as the line's author
  recorded it, and nothing after but trailing whitespace. One line guards
  one statement.
  {#s-i6cch2 <arch} **When a guard resolves.** A guard line resolves when it is well formed and names an id marked at exactly one place.
  * {#s-271vlg <arch} An implementation reference naming a derived
  statement is stale when its recorded hash differs from that statement's
  current hash.
  