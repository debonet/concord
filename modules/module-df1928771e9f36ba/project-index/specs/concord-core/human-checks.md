# Human Checks

Statement ids: complete

{#s-0eydbi <m-k55xs4} **Do and look for.** An `i` line tells the CEO how to
  check a behaviour by hand and what to look for: its text holds the bold
  label `**Do:**` and, after it, the bold label `**Look for:**`, each
  followed by text before the next label or the line's end.
  * {#s-32o5r7 <m-58bbc0} **Rewording resets a check.** Rewording an `i` line
  changes its hash, so a pass recorded before any rewording leaves the
  check `stale` and puts it back on the worklist (The worklist, below).
{#s-b0mknl <arch} It then writes the
  worklist page to `<path>`, creating or replacing that file, prints
  `Worklist: <n> checks written to <path>`, writes no other file, and
  exits 0. {#s-ddsepn <arch} **Problems.** A check's last verdict is its last record whose
  `sVerdict` is not `reset`; it has an open problem when that verdict is
  `fail`, or is `pass` or `unable` with a non-empty note, and a `reopen`
  verdict closes it. {#s-g8vx0p <m-yj1h1y} `**Do:**` tells the human what action to perform, and
  `**Look for:**` states the observable result that counts as correct.

* {#s-ipidyd <m-yj1h1y} A recorded pass becomes stale when the instruction or the
  linked implementation changes, so the human can repeat the check against
  current behavior.

* {#s-lgrhug <m-xjun0a,m-2xr2e6}
  So the checks a change touches are those named by `@checks` references in
  changed implementation regions, and checks whose text or linked statement
  changed.
* {#s-m544u1 <m-xjun0a,m-2xr2e6} **What a check covers.** An `i` line carries no
  target list. An implementation file names a check it supports with
  `// @checks i-xxxxxx@hhhhhhh`; the check's related implementation regions
  are exactly the source regions with a resolving reference to its id, with
  an initial header reference covering the whole file. {#s-oy6kxo <m-58bbc0,m-p5u7hb,m-2xr2e6} **Status.** A check's status is read from the last line of
  that file naming its id: `passed` when it records a pass whose `sHash`
  is the check's current hash and whose `asHashForTarget` holds, for every
  implementation file with a resolving `@checks` reference to the id, the
  current hash of the source lines owned by those references; `stale` when it records any other pass; `failed` when it
  records a fail; and `unchecked` when it records `unable`, `reopen` or
  `reset`, or when no line names the id. {#s-tclcd8 <m-p5u7hb} A target that does
  not resolve has no current content hash, so a pass recorded while it
  resolved is stale once it does not.
  {#s-vhci8f <m-k55xs4} It is never a jest test: no test link resolves to it.
* {#s-wmc3ut <m-yj1h1y} An interactive check is not an automated test and does not
  replace one.
{#s-zac0m4 <arch} An `i` line lacking either label, holding them in the other
  order, or with no text after either is malformed, reported in (6).
  {#s-zunww7 <m-yj1h1y} `reopen` returns a check to the unchecked worklist so it can
  be performed again.
* 

* {#s-wp3dpp <arch} So a
  change to a checked region that only adds, removes or edits
  comments, or only changes whitespace outside literals, keeps its content
  hash and leaves every check covering it as it was; any other change to
  its text changes the hash and makes a passed check covering it `stale`.

