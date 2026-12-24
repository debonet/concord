# Human Checks

Statement ids: complete

{#s-1r46le <arch} It prints one line naming the id of
  each answer whose `sHash` or target hashes differ from the check's
  current ones, since such a pass leaves the check `stale`.
  {#s-21250a <arch} When the file is not such an array, or any answer names an
  id that is no `i` line held by exactly one marker, it names the problem
  on stderr, appends nothing and exits non-zero; otherwise it exits 0.


* {#s-3m5iin <m-58bbc0} Each card shows the check's text after
  `**Do:**` as what to do and its text after `**Look for:**` as what to
  look for, then three radio options, `Pass — ` followed by the look-for
  text, `Fail` and `Couldn't check`, then a free-text note box.
  {#s-4kpjgj <arch} Text taken from a spec is shown as plain text: `**` and
  code-span backticks removed, every other character shown as written and
  never read as HTML, so a look-for text holding `<dialog>` shows those
  eight characters.
* {#s-5406e5 <arch} Every check on the
  worklist has its own card, however many checks one change reset.
* {#s-7yybm5 <arch} When the path supplied to `--work` does not name an existing
  readable file, `concord query --worklist <path> --work <file>` reports the
  error to standard error, exits non-zero and does not create or replace the
  worklist page at `<path>`.
* {#s-97jgxt <m-p5u7hb} within that group and the rest, checks run by reset date,
  oldest first, then by spec path and line. {#s-bxs0rr <arch} With no
  argument it reports (28) over the whole tree and exits 0; with a spec
  path it reports (28) for that spec's checks and exits non-zero when it
  holds an entry.
* {#s-d0p52k <m-p5u7hb} **Writing the worklist.** `concord query --worklist <path>` first appends
  one `reset` record for each check whose status is `stale` or that no
  record names: `sId`, `sHash` and `asHashForTarget` as `--pass` records
  them, `sVerdict` `reset`, `sDate`, an empty `sNote`, and `sReason`,
  which is `reworded` when its last pass's `sHash` differs from the
  check's current hash, `code` when only target content hashes differ,
  and `new` when no record named it. {#s-ezm2c1 <arch} A page written with no check on
  the worklist says there is nothing to check.
{#s-hiu3ve <m-58bbc0} **Recording answers.** `concord query --answers <file>` reads a JSON array
  of answers in that form and appends, for each in order, one record with
  its `sId`, `sHash`, `asHashForTarget`, `sNote`, its `sKey` as
  `sVerdict`, and the run's date, so each verdict is recorded at the text
  and code the page showed. {#s-i5r6dl <m-58bbc0} **The worklist page.** The page is one self-contained HTML
  file in the form of the CEO's questions page, to be published as a
  claude.ai artifact with the `comments`, `db` and `user` capabilities,
  titled `AIOS hand checks`, holding one card per worklist check in
  worklist order. {#s-ikjpbw <m-58bbc0,m-p5u7hb} **The worklist.** A check is on the worklist when
  its status is `unchecked` or `stale`, and only then; a failed check
  leaves it until a `reopen` record follows its fail.
  Worklists track ongoing human verification, not project migration.
{#s-ocpfpw <arch} Beside the other lists Concord reports (28)
  each `i` line that has a target list or no resolving `@checks` reference,
  naming the spec, line and id, under the heading `interactive checks with
  no implementation link`. {#s-pclybh <arch} Run a second time over the same tree and records on
  the same date, it appends no record and writes the same bytes.
* {#s-q7m4bx <arch} The worklist page writer resolves its
  packaged page template and companion script from the Concord installation,
  independent of the adopting project's working directory.
  {#s-rypq7c <arch} **The interactive query.** `concord query --interactive`
  lists the hand checks.
  It prints every interactive check, grouped by spec, with its line, id,
  status, the date of its last record, and its text after `**Do:**` and
  after `**Look for:**`, then one line
  `Interactive checks: <n> passed of <m>`, and exits 0. {#s-s8an6z <arch} Beside the other lists Concord reports (29)
  each check with an open problem, naming the spec, the line, the id, the
  verdict, its date and its note, over the whole tree with no argument
  and for that spec's checks with a spec path; (29) never changes the
  exit code. {#s-w0n91e <m-yj1h1y} An interactive check records a manual action and
  expected observable result for a human to judge; Concord exposes both as
  check text.
* {#s-4d7ac3 <m-9f4e1c} Every declared interactive check is required manual evidence. `concord validate` lists each check's current status and refuses unless the check has a current recorded pass.
* {#s-xsbw7s <arch} `concord query --interactive` prints (29) after its summary line.
{#p-n8m5z2 >specs/human-check-code-normalization.md} The normalization applied to source regions when hashing human-check evidence.

{#s-b0mknl <arch} It then writes the
  worklist page to `<path>`, creating or replacing that file, prints
  `Worklist: <n> checks written to <path>`, writes no other file, and
  exits 0. 

{#s-z7gbzu <m-p5u7hb} `concord query --worklist <path> --work <file>`, the file listing paths
  relative to the repo root one per line, puts first every check named by a
  resolving `@checks` reference in a listed implementation file;
  * {#s-g8h2jz <arch} A card whose check's last reset has reason `reworded` says the
  check was reworded since its pass on that pass's date, and one with
  reason `code` says the code it checks changed since that date.
  {#s-ggobif <arch} `concord query --unable <id>`,
  optionally followed by `--note <text>`, and `concord query --reopen <id>` append one line in the same form
  whose `sVerdict` is `unable` or `reopen`, under the same refusals.
  * {#s-khw3hm <arch} **Recording a verdict.** `concord query --pass <id>` and
  `concord query --fail <id>`,
  each optionally followed by `--note <text>`, append one line to
  `test/interactive-passes.jsonl`, creating it when absent: a JSON object
  whose fields are `sId`, the id; `sHash`, the check's current hash;
  `sVerdict`, `pass` or `fail`; `sDate`, the run's UTC date as
  `YYYY-MM-DD`; `sNote`, the note or an empty string; and
  `asHashForTarget`, an object holding, for each implementation file with a
  resolving `@checks` reference to the check, its current content hash
  (Target content hashes, below). {#s-khy3o7 <arch} It
  writes nothing.
* {#s-yu6zet <m-p5u7hb} **Order.** A check's reset date is the date of its last
  record whose `sVerdict` is `reset`, `reopen` or `unable`.
* {#s-31cdr2 <arch} No status changes any run's exit code.
* {#s-5maqkz <m-yj1h1y} A recorded `pass`, `fail` or `unable` indicates the
  verdict the reviewer submitted; Concord does not independently verify that
  the manual action was performed or that the expected result was observed.
* {#s-j0u6oi <arch} They
  write nothing else and exit 0; for an id that is not an `i` line held
  by exactly one marker they name the problem on stderr, write nothing
  and exit non-zero.
* {#s-4a8n2d <arch,m-58bbc0,m-p5u7hb} Verdicts on hand checks
  are recorded, in the form Recording a verdict gives, in the record file
  the project declares; AIOS's declared record file is
  `test/interactive-passes.jsonl`.

