# Diagnostic observation sections

Statement ids: complete

## Purpose

Render diagnostic sections for observation records.

## API

* {#p-d1agn4 >modules/module-df1928771e9f36ba/specs/diagnostic-rendering.md} Shared section-rendering and report-composition contract.

## Observable Behaviour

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
