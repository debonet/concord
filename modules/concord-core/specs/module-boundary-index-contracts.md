# Core contracts for Project Index behavior

Statement ids: complete

## Core

* {#s-bnd004 <m-yzk3ge,m-akl3xi,m-djixd2} A top-level Concord command uses its working directory as the adopting project's root when it loads project artifacts.
* {#s-bnd005 <arch,m-t1m1ng} A multi-phase top-level command that analyzes or validates the project reports its measured analysis and validation phases to standard error using the Concord phase-duration format.
* {#s-bnd006 <m-9f4e1c} `concord validate` refuses when an active specification statement has invalid provenance or a motive supersession reference is missing, ambiguous, malformed, non-motive, or cyclic.
* {#s-bnd009 <m-4c6636} During the stamped-reference compatibility period, diagnostics may identify accepted stamped specification references as legacy syntax or legacy-stale syntax.
* {#s-bnd011 <arch,m-yy30zw} The cross-suite query reports test-file counts using the project's declared suites.
* {#s-bnd013 <m-9cpj4x} `concord clean` removes the parsed-source and tag-location indexes so a later project-wide command rebuilds them.
* {#s-bnd015 <m-3x7kqv} Module validation reports a generated-file source declaration that is absent, ambiguous, or outside declared module roots.
* {#s-bnd017 <m-3x7kqv} Module validation reports generated output whose copied Concord markers differ from the declared source markers.
* {#s-bnd073 <arch} Unproving-test diagnostics use the backed-guard analysis result when determining whether a test proves none of its statements.
* {#s-bnd021 <m-z7q4c2} A successful Concord source-mutation command queues changed files and tag identities before it returns.
* {#s-bnd023 <m-msemdh,m-0ctk3u} Remapping implementation-group identities preserves the group boundary defined by its directive group.
* {#s-bnd025 <arch,m-z7q4c2} If the Git cache location is not writable, cache fallback does not suppress validation fallback when required relationship snapshot data is absent.
* {#s-bnd029 <arch} Coverage reports apply the declared source scope to the completed coverage measurement.
* {#s-bnd031 <m-sjwtwk} Diagnostics reports a discovered sidecar that is not read because its target is absent, not a regular file, or an ineligible file type, naming the sidecar path and rejection reason.
* {#s-bnd035 <m-58bbc0} A hand-check report marks a previously passed check stale after that check's statement is reworded.
* {#s-bnd037 <arch} Concord's ownership report identifies each test file with a missing or unresolved owner line and reports the owner path and line when it is malformed or misplaced.
* {#s-bnd041 <arch} Diagnostics reports unresolved and stale guard references with their source locations and target ids.
* {#s-bnd043 <m-b2shvm} Validation refuses a link line whose well-formed specification id has no active statement.
* {#s-bnd045 <m-skitwz} The superseded-motive report lists each statement whose derivation ancestry reaches a superseded motive through roots or inclusions.
* {#s-bnd049 <m-f75zwe,m-1irlik} Test reports use the test name as the test call's display label.
* {#s-bnd051 <arch} Diagnostics reports unresolved project references by their relationship kind and missing target id.
* {#s-bnd061 <m-k8p3qv} `concord clean` removes parser-cache and incremental test/coverage cache records.
* {#s-bnd063 <arch} A retyped-reference report identifies the unresolved reference and the id currently held under another type letter.
* {#s-bnd065 <m-b4h874} Report composition obtains diagnostic sections from the report-rendering interface while the relationship-index API remains independent of those renderers.
* {#s-bnd075 <arch} The worklist command prints the number of checks written and the requested output path, then exits successfully when the page is written.
* {#s-bnd078 <arch,m-t1m1ng} The top-level command wrapper emits exactly one elapsed-time report per invocation, including successful commands, early exits, dispatch failures, and utility failures; internal command calls do not emit additional elapsed-time reports.
* {#s-bnd079 <m-skitwz} `concord validate` refuses each active specification statement whose derivation ancestry reaches a superseded motive and directs the agent to remove that statement, create a newly identified replacement if the obligation remains, and update or remove affected links.
* {#s-bnd080 <arch,m-t1m1ng} A top-level Concord invocation measures elapsed time with a monotonic clock from before dispatch until the selected utility returns or fails.
* {#s-bnd068 <arch,m-r3llz8} Diagnostics reports malformed, unresolved, and stale implementation, test-file, and hand-check references with their source path, line, and target.
* {#s-bnd070 <m-c7c59d} `concord validate` reports an unresolved legacy `#t-` marker as requiring classification.
