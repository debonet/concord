# Diagnostic test and code coverage sections

Statement ids: complete

## Purpose

Render diagnostic sections for test ownership, implementation references, and unit-test evidence.

## API

* {#p-d1agn3 >modules/module-df1928771e9f36ba/specs/diagnostic-rendering.md} Shared section-rendering and report-composition contract.

## Observable Behaviour

* {#s-35xfrz <m-gd4p2n,m-crpm38} List (41) reports each resolving legacy path-and-location `@tested-by <path>#tu-<hash>` link, naming its code file, directive line, owned source range and resolved test unit. It is informational and never changes the exit code.
* {#s-p5s17p <arch,m-itacmk} The report includes an informational `implementation regions without a unit-test link` section for each resolving `@implements` reference whose owned region lacks a resolving `@tested-by #ut-` reference to a unit test that proves the same statement. `#it-` links do not satisfy this check; unresolved legacy `#t-` test units are not counted as unit evidence. This section never changes the exit code.
* {#s-s5f1o3 <arch,m-z2a132} The report includes an informational `legacy file-only tested-by links` section for every resolving path-only `@tested-by` reference, naming its code file, directive line, owned source range and test file. This section never changes the exit code. A reference naming a test unit is not included.
* {#s-gpqy5p <arch,m-6pxcni} The command reports each statement with no resolving test link.
  {#s-es3q0i <arch,m-6pxcni} The command reports each statement with no resolving `@implements` reference.
* {#s-i6rjuw <arch,m-6pxcni,m-2xr2e6} The command reports (31) each statement with no resolving `@implements` region or file-wide reference. A (31) entry for a `not-yet-implemented` statement is identified as intentional.
* {#s-sw5amm <arch,m-6pxcni,m-2xr2e6} The command reports (32) each implementation file with no resolving implementation reference or no resolving `@tested-by` reference.

## Dependencies

* `specs/test-source-relations.md` defines test-source overlap.
* `specs/human-check-analysis.md` defines check findings.
* `specs/diagnostic-rendering.md` defines how sections are composed into the command report.
