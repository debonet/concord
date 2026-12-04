# Concord: content review

Statement ids: incomplete

## Purpose

Define the agent-assisted review queue for specification-statement granularity
and motive self-containment. The queue surfaces editorial judgments; it does
not replace `concord validate` or claim that a reviewer proved behavior.

## Candidate set

* {#s-pdowp0 <m-fs0ztp@06ec497} A review candidate is one current `s` statement or one
  current `m` motive discovered from the project's indexed specification and
  intent files. A statement candidate is reviewed for the granularity rule in
  `specs/spec-map-line-types.md`; a motive candidate is reviewed for its
  self-containment rule.
* {#s-emf3el <m-fs0ztp@06ec497} Each candidate has a deterministic review id derived from
  its semantic id, type, and review-evidence fingerprint. The fingerprint
  covers the marked content and all evidence returned for review, including
  relevant roots, derived statements, and surrounding context. A change to
  any of that evidence makes a new candidate and leaves the prior verdict
  stale. Moving unchanged content without changing its review evidence does
  not change its review identity.
* {#s-5ka78f <m-fs0ztp@06ec497} A candidate result includes the complete marked
  line, its containing file and heading, nearby text needed to interpret it,
  its roots or derived statements when relevant, and explicit review criteria.
  For a motive, human-source context includes only durable project artifacts;
  the command cannot recover unrecorded conversation history. It does not
  include unrelated project content.
* {#s-hdc30x <arch} Candidate evidence includes only relationships whose referenced
  nodes exist in the current index; an absent relationship endpoint is omitted
  without aborting candidate discovery or handout.

## Existing projects

* {#s-65go90 <m-nzyzxk@56bf7dc} A project updating from a Concord release earlier than 0.0.9
  applies the dated content-review migration before recording that migration
  date as complete. It reviews every current motive and specification
  statement with the queue, records each verdict through `--mark`, and follows
  the migration's remediation steps for every verdict other than `adequate`.
  If a verdict requires human clarification, the migration remains incomplete
  until the human supplies the missing context or decides how to retire the
  affected motive. Changes made during remediation create new review
  candidates; those candidates receive their own review before completion.

## Review judgments

* {#s-lqg4j2 <m-fs0ztp@06ec497} A statement review returns `adequate` when the line
  expresses one independently testable obligation; `needs-splitting` when it
  combines separately satisfiable obligations; or `unclear` when the reviewer
  cannot determine the intended obligation from the specification context.
  A needs-splitting result names each proposed obligation separately.
* {#s-e93af4 <m-fs0ztp@06ec497} A motive review returns `adequate` when its complete
  intent can be understood without prior conversation or machine-authored
  artifacts; `needs-context` when the omitted referent is recoverable from
  supplied human-source context; or `human-clarification` when durable human
  source context is absent or does not establish the referent. A needs-context
  result quotes the motive verbatim, names the source and exact referent, and
  proposes a self-contained record that preserves the quotation. A reviewer
  never guesses missing human intent.
* {#s-u0vjti <m-fs0ztp@06ec497} A reviewer does not rewrite or split specifications.
  Specification statements are immutable: a needs-splitting finding proposes
  replacement obligations, and the project architect creates new statements
  and removes the obsolete broad statement under the normal specs-before-code
  process. A motive remains verbatim; when its referent is recoverable, a
  correction preserves the quotation and supplies the context. When its
  referent cannot be established, the finding requires human clarification;
  the old motive remains available as historical context and is not used as a
  basis for new active requirements until clarified.

## Command and queue

* {#s-ptcspv <m-fs0ztp@06ec497} `concord review-content` is the command for reviewing
  statement granularity and motive self-containment. With no option it prints
  only the number of candidates eligible for review; `--count` prints the
  same number. `--nextreview [--since <duration>]` atomically hands out one
  eligible candidate, timestamps it, and returns its evidence, criteria,
  `remaining_count`, and next-step instructions. When none is eligible it
  returns `candidate: null`, `remaining_count: 0`, and says no additional
  candidates are available now. The default handout cooldown is one hour;
  `--since` changes it.
* {#s-5woy4l <m-fs0ztp@06ec497} The eligible count is the number of current candidates without a
  recorded verdict whose last handout is older than the selected cooldown.
  Concurrent handouts cannot assign the same candidate during that cooldown.
  A reviewer that exits without returning a verdict makes its candidate
  eligible again after the cooldown.
* {#s-kxbyu7 <m-fs0ztp@06ec497} `--mark <review-id> <verdict> --note <text>` records exactly one
  verdict: `adequate`, `needs-splitting`, `needs-context`, `human-clarification`,
  or `unclear`. The note is required for every verdict and records the evidence
  supporting it or the proposed correction. Marking a finding does not change
  project files or clear validation errors.
* {#s-jhfhgy <m-fs0ztp@06ec497} Concord stores review records under `.concord/content-reviews/`
  as one record per candidate. Commands are the only supported way to read or
  update these records. A record is current only while both its semantic id
  and content hash match the indexed candidate; changed or removed candidates
  make old records stale and exclude them from current counts.
* {#s-7hxhcm <m-fs0ztp@06ec497} The calling model starts with `concord review-content`
  and launches as many generated `content-reviewer` agents concurrently as
  its harness allows while the eligible count is positive. Each reviewer runs
  `concord review-content --nextreview` at startup, examines exactly the
  handed-out candidate and returns its evidence-based verdict and the startup
  `remaining_count` to the coordinator without recording the verdict itself.
  The coordinator records the returned verdict with `--mark`, after checking
  that it matches the assigned candidate. When `remaining_count` is positive,
  the caller launches another reviewer. A reviewer may find no candidate
  because another agent received the last eligible item. The loop ends when no
  eligible candidates remain;
  findings requiring correction are then handled through the normal
  architect-then-fixer process, and human-clarification findings are brought
  to the human with the missing context clearly identified.

* {#s-hdzg7h <arch} When Git common-directory metadata is available, Concord stores
  handout claim state under the common repository root's `tmp/` directory so
  worktrees share claim cooldowns.

## Safety and scope

* {#s-ps31xh <m-fs0ztp@06ec497} A content reviewer may not edit project files,
  record verdicts, infer a missing human referent, or mark a finding adequate
  merely because existing tests pass. The coordinator records only the verdict
  returned for the matching review id, using the command.
* {#s-z7aqfl <m-fs0ztp@06ec497} The content-review queue is advisory. It neither changes the
  result of `concord validate` nor makes a statement or motive formally
  satisfied. Its purpose is to find items that need clearer decomposition or
  explicit human context.

## Error handling

* {#s-lne4ix <arch} `--since` accepts `0` or a positive integer followed by `s`, `m`,
  `h`, or `d`; `0` makes every outstanding handout immediately eligible. An
  invalid or overflowing duration is an invalid argument.
* {#s-g9swct <arch} Invalid options, missing or extra command arguments, an unsupported
  verdict, a missing `--note`, or an invalid `--since` value make the command
  exit 2, write a diagnostic to standard error, and leave review records and
  handout state unchanged.
* {#s-cvhrd8 <arch} If persistent review or handout state cannot be read, decoded,
  or validated, the command exits 2 with a diagnostic on standard error; it
  does not report a successful count, handout, or verdict, and it does not
  overwrite the invalid state.
* {#s-x75lvl <arch} If the project configuration is missing or invalid, or its
  current candidate index cannot be built, the command exits 2 with a
  diagnostic on standard error and does not alter review or handout state.
* {#s-pbwngn <arch} If the command cannot safely record a handout or verdict because
  the state is not writable or remains contended, it exits 2 with a diagnostic
  on standard error and reports no successful handout or verdict.
* {#s-g3i5d4 <arch} `--mark` with an unknown or no-longer-current review id exits 2,
  writes a diagnostic to standard error, and does not create or replace a
  verdict record.
* {#s-air9kq <arch} If a candidate remains indexed but its source file cannot be
  read while preparing a handout, the command still returns that candidate and
  its indexed marked content; its unavailable heading and nearby source
  context are represented as `null` rather than aborting the queue.
* {#s-hibvrr <arch} The command operates when the project has no accessible Git
  metadata, keeping its review and handout state local to the project while
  preserving the same candidate and verdict behavior.
