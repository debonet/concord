# Unit coverage analysis

Statement ids: complete

## Purpose

Identify implementation regions without a valid overlapping unit-test relationship.

## API

* {#s-4q8m2v <arch} `fvaNoUnitCoverage(aModel, aLines)` returns a subset of `aLines.vaImplements`, retaining the original implementation-reference records.
* {#s-7v1c5p <arch} A returned implementation region has no valid overlapping `@tested-by` relationship to a non-legacy `#ut-` test unit whose proving call proves that region's specification id; legacy file or unit links, `#it-` integration tests, other code files, and non-overlapping source ranges do not satisfy unit coverage.
* {#s-l3t1bu <m-c7c59d} A `#it-` integration test may be linked to multiple implementation regions or modules, and it does not satisfy a missing unit-test link.
* {#s-4w8ezi <m-c7c59d} A legacy `#t-` test identity does not count as unit-test coverage.
* {#s-v7zzs5 <m-c7c59d} An unresolved legacy `#t-` marker is not unit-test coverage evidence.

## Dependencies

* `specs/relationship-index.md` defines resolved code references and test-unit proof records.
* `specs/artifact-markers.md` defines unit-test identities and source-region link scope.
* `specs/relationship-analysis.md` defines the implementation-reference records supplied to this analysis.
