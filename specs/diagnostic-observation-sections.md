# Diagnostic observation sections

Statement ids: complete

## Purpose

Render diagnostic sections for observation records.

## API

* {#p-d1agn4 >specs/diagnostic-rendering.md} Shared section-rendering and report-composition contract.

## Observable Behaviour

* {#s-99gqqj <arch} **Malformed entries (34).** Beside the other lists the
  checker reports (34) each malformed entry, naming the observations
  file, the line, the heading's opening words and what is wrong.
* {#s-m4ejnc <m-5cyvk4,m-h8iu7n} **Dangling citations (35).** It reports (35)
  each dangling citation, naming the citing file, the line and the id.
* {#s-cz0mnp <m-h8iu7n,m-oe3cd1} **The observations (36).** It reports (36) each
  entry that is not malformed, naming its line, its id or the word
  `placeholder`, its title's opening words, its status and the number of
  its citations; for a `pending` entry it names each target that holds it
  back and why: `unstamped`, `stale`, `unproved`, `not passed` or `hand
  check cited from a rules file`. {#s-1vfjup <arch} (36) ends with one line,
  `Observations: <n>, <r> retirable`.

## Dependencies

* `specs/observation-analysis.md` defines observation validity and citation findings.
* `specs/diagnostic-rendering.md` defines how sections are composed into the command report.
