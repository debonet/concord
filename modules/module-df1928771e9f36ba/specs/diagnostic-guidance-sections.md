# Diagnostic guidance sections

Statement ids: complete

## Purpose

Render diagnostic sections for guidance references and guidance lines that have no prompt use.

## API

* {#p-d1agn6 >modules/module-df1928771e9f36ba/specs/diagnostic-rendering.md} Shared section-rendering and report-composition contract.

## Observable Behaviour

* {#s-bmkxya <arch} **The guidance lists.** Beside the other lists Concord
  reports (26) each guidance reference that does not resolve or is
  stale, naming the file, the line, the id and why, with both hashes when
  stale; and (27) each guidance line that carries no `via=prompt` and
  that no guidance reference names, naming the spec, the line and the id.
  {#s-8xfzz3 <arch} With no argument it
  reports both over the whole tree and exits 0. {#s-mbcxy1 <arch} With a spec
  path it reports (26) for references naming that spec's lines and (27)
  for that spec's guidance, and exits non-zero when (26) holds an entry;
  (27) never changes the exit code.

## Dependencies

* `specs/artifact-markers.md` defines guidance lines and accepted references.
* `specs/guidance-reference-analysis.md` defines parsed and resolved guidance references.
* `specs/diagnostic-rendering.md` defines how sections are composed into the command report.
