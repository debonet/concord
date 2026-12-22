# Concord: observations

Statement ids: complete

## Purpose

Where an adopting project records what was observed going wrong, so that
it never piles up as dated history in the files that hold the project's
rules; how a standing rule cites the observations it rests on; and how an
observation is retired, its entry and every citation deleted, once proof
shows it fixed.

## His words




## Terms

* {#d-qwjff3 <m-h8iu7n,m-zr1tsi} **Observation** — a fact observed in an
  adopting project about something going wrong, or working only by luck:
  a mistake an agent made, a claim the human corrected, a test red in a
  full run and green alone; stated as what was observed, not as a story.
* {#d-oqerxu <m-h8iu7n} **Rules file** — a file of standing instructions the
  agents of an adopting project read, as its `AGENTS.md`, its `CLAUDE.md`
  or an orchestration file, that the project declares as one.
* {#d-0tdlzb <m-h8iu7n} **Observations file** — the one file of an adopting
  project that holds its observations.

## The observations file

* {#s-jt2a2g <m-h8iu7n} **One per project.** An adopting project's observations
  are held in one markdown file, at the path its `concord.json` declares as
  `observations_file` (`specs/concord-process.md`, The settings file), and
  in no other file.
* {#s-89dowx <arch} **Absent is empty.** When no file exists at that path, the
  project holds no observations, and no Concord command fails for it.
* {#p-4c90fe >s-bglnq0} A `concord.json` whose `observations_file`, or its legacy
  alias, lies under a directory its spec directories setting matches is a
  bad settings file.
* {#s-awl70k <m-h8iu7n} **Entry heading.** An observation entry begins at a
  level-2 heading whose text opens with an observation marker followed by
  the entry's title.
* {#s-fm48u9 <m-h8iu7n} **Entry extent.** An observation entry includes its
  heading and every following line up to but excluding the next level-2
  heading or the end of the file. {#s-7rzud7 <arch} Text before the file's first level-2
  heading is its preamble and holds no observation.
* {#s-s94pmp <m-h8iu7n} **The marker.** An observation marker is `{#`, an id
  part, an optional target list, and `}`. {#s-xz2yo9 <m-h8iu7n} The id part is
  `o-` followed by six characters, each a lowercase letter or a digit, as
  in `{#o-k3p9qa}`, or the placeholder `o-?` with nothing after the `?`.
* {#s-k9m4v2 <m-h8iu7n,m-oe3cd1} **Target lists.** A marker may carry a target
  list after its id part: one space, `>`, then one or more targets
  separated by commas with no spaces, before the closing `}`, as in
  `{#o-k3p9qa >s-aaaaaa,i-bbbbbb@hhhhhhh}`. Through 2027-03-11, a stamped
  `s` target is also accepted as legacy syntax for the same statement id;
  beginning with releases dated 2027-03-12, a stamped `s` target is malformed.
* {#s-q8d2nm <arch} An `s` target uses the bare stable statement id; an `i` target
  may carry `@` and seven lowercase hexadecimal characters recording the
  interactive check's hash when the target was set.
* {#s-v4j8pk <arch} A target resolves when its id is held by exactly one marker
  in the project's specs.
* {#s-613a7a <m-x6ducn} A resolving stamped `i` target is stale when its stamp differs
  from the interactive check's current hash (`specs/artifact-model.md`, The text hash).
* {#s-733el5 <arch} A level-2 heading is malformed when its text does not open with
  an observation marker of the form above.
* {#s-oe1217 <arch} An observation entry is malformed when its title is empty.
* {#s-5ydvru <arch} An observation entry is malformed when its target list is not
  of the form above.
* {#s-2bgqv8 <arch} An observation entry is malformed when a target names a line
  whose type is neither `s` nor `i`.
* {#s-pq2erf <arch} An observation entry is malformed when one of its targets
  does not resolve.
* {#s-cdycib <arch} An observation entry is malformed when one of its targets is
  named more than once.
* {#s-79nr8u <arch} Two observation entries holding the same id are both
  malformed.
* {#s-dirf89 <arch} An observation entry is malformed when its id body (the six
  characters after `o-`) is held by a marker in a spec under any type letter.

## Citations

* {#s-uhmye6 <m-h8iu7n,m-oe3cd1} **Citation form.** A file cites an observation by
  `[o-xxxxxx]`: `[`, the observation's id and `]`.
* {#s-h01tkj <arch} **Where citations are read.** In the specs, the declared
  rules files and the observations file, a citation is any `[o-` followed
  by six lowercase letters or digits and `]`, outside backtick code spans
  and fenced code blocks. {#s-535340 <m-x6ducn} In every file a declared language
  reading reads, under the project's read directories and suites and
  outside its ignored ones (as guidance references are read,
  `specs/artifact-markers.md`, Guidance), a citation is read only inside
  a comment of that file's reading, never inside a literal. {#s-gk0bmt <arch} No
  other file is read for citations.
* {#s-lko4ia <m-h8iu7n,m-5cyvk4} **Dangling citations.** A citation resolves when
  exactly one entry of the observations file, malformed or not, holds its
  id; a citation that does not resolve is dangling.

## Status and retirement

* {#s-h8n2vf <m-h8iu7n,m-oe3cd1} **Status.** Every entry that is not malformed has
  one status: `placeholder` while its id part is `o-?`; `open` while it
  carries no target list; `retirable` when every target resolves and is
  satisfied and every `i` target is stamped and current; and `pending`
  otherwise.
  {#p-3c7a2d >s-6bdfc8} An `s` target is satisfied as Roots and conclusions
  gives (`specs/artifact-model.md`), so by a test that proves it.
  {#s-0f54cd <m-x6ducn} An `i` target is satisfied when its status is
  `passed` (`specs/human-checks.md`).
* {#s-comu8t <m-oe3cd1} **A rule's evidence needs a mechanical guard.** An entry
  cited from a declared rules file is `retirable` only when every target in
  its list is an `s` line; while any target is an `i` line it is
  `pending`, since a hand check is no mechanical guard.
* {#s-8782no <m-h8iu7n} **Retirement deletes.** Retiring an observation is
  deleting its entry and every citation of it; nothing records that it
  existed, and a later citation of its id is dangling.
* {#s-7gqzpb <arch} **No command retires.** No Concord command deletes an
  observation entry or citation, or rewrites an entry's title or body.
* {#s-6v4k2m <arch} During the legacy specification-link compatibility period,
  `concord remap` may remove a content-hash suffix from an observation entry's
  specification target while preserving the target's statement id and every
  other part of the entry.

## The checker's lists

* {#s-q5c85w <arch,m-h8iu7n,m-zr1tsi} **Observation-like text (37).** It reports
  (37), in each declared rules file and outside its fenced code blocks,
  each line holding a date written as four digits, `-`, two digits, `-`
  and two digits with no digit directly before or after, or, ignoring
  case and as whole words, `flake`, `flaky` or `red once`, naming the
  file, the line and the matched texts; a line holding none of these, as
  "run the suites again" or "until the boundary is fixed", is not named.
  {#s-k7m8d0 <arch} A line holding the text `RULING (CEO)` or
  `RULING (architect)`, in a code span or not, is not named in (37).
  {#s-b6pwed <arch} A declared rules file that does not exist is named in (37)
  as missing.
* {#p-6a4d19 >s-l0wfl7} **When they are reported.** A run with no argument reports
  (34), (35), (36) and (37) and exits 0; a run with a spec path reports
  none of them, and none changes its exit code.
* {#p-rg86d6 >s-o2x8cs} Which of these entries refuse a commit is given by The
  refusing entries (`specs/concord-process.md`).

## Assigning and querying

* {#s-e96112 <m-x6ducn} **Minting.** `remap` also gives each `{#o-?}`
  placeholder in the observations file a fresh id, `o-` and a body minted
  as Assigning ids gives (`specs/artifact-model.md`). {#s-a40yzg <arch} Every body the
  run mints, for a spec line or an observation, is held before the run by
  no marker in a spec and no entry in the observations file.
* {#s-mzimlc <arch} For each stamped `i` target, `concord remap` prints one line in the form
  `<file path>:<line>  <observation id>  <target id>@<hash>`.
* {#s-hj6k2p <m-h8iu7n} **The observation query.** `--sid <id>` given an observation
  id prints the observations file and the entry's line, its title, its
  status, one line per target reporting resolution and satisfaction, plus
  stamp and staleness for an `i` target, and one line per citation giving
  the file and the line; it exits 0. {#s-l4dvnu <arch} For an observation id no entry holds,
  or one two entries hold, it names the problem on stderr, prints nothing
  on stdout and exits non-zero.

## Recording, citing and retiring


## Dependencies

* {#p-m3kqgs >modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-model.md,modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-markers.md,specs/human-checks.md}
  The checker's markers, text hash, satisfaction of statements and hand
  checks, and the assign command.
* {#p-urjcuw >modules/module-df1928771e9f36ba/specs/concord-core/concord-process.md#the-settings-file,modules/module-df1928771e9f36ba/project-index/specs/concord-core/concord-process.md#what-stops-a-commit}
  The settings that declare the observations file and the rules files, and
  the gate.
