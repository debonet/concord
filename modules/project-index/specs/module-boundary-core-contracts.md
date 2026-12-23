# Project Index and Core contracts

Statement ids: complete

## Project Index

* {#s-bnd001 <m-yzk3ge,m-akl3xi,m-djixd2} The project model reads configured Concord artifacts relative to the adopting project's root supplied to the model builder.
* {#s-bnd008 <m-4c6636} A specification reference resolves by its bare stable `s-` identity during the stamped-reference compatibility period.
* {#s-bnd010 <arch,m-yy30zw} Test discovery classifies files under configured suite directories using the project's language readers, independently of filename suffix conventions.
* {#s-bnd016 <m-3x7kqv} Generated outputs are excluded from artifact-ownership, relationship, coverage, and query records when their parsed Concord markers match the declared source markers.
* {#s-bnd018 <arch} A test call's proof set is the union of resolving proof groups whose owned source ranges overlap the call body; test-framework nesting does not extend those ranges.
* {#s-bnd072 <arch} The project model exposes backed-guard proof records to derived-owner analysis, unlinked-test analysis, and complete-spec checks for tests that prove none of a spec's statements, and to no other analysis.
* {#s-bnd020 <m-z7q4c2} A successful source mutation invalidates parsed records only for changed files and their paired sidecars or targets, while retaining the previous relationship snapshot for dependency expansion.
* {#s-bnd022 <m-msemdh,m-0ctk3u} An implementation-group identity marker immediately following a complete directive group belongs to that group and does not change the group's source scope.
* {#s-bnd024 <arch,m-z7q4c2} When `.git` is a directory but its cache location is not writable, parsed-source, relationship-index, incremental-coverage, and dirty-worklist records use `tmp/concord/cache` without changing validation semantics.
* {#s-bnd028 <arch} Coverage source discovery includes every in-scope JavaScript source file under the declared coverage directories and excludes test files, `node_modules`, and build output.
* {#s-bnd030 <arch} A recognized sidecar insertion maps to its corresponding virtual directive group without changing the target file's source line numbers or group scope.
* {#s-bnd066 <m-msemdh,m-0ctk3u} A sidecar may carry an implementation-group identity immediately after its complete virtual directive group without changing the group's source scope.
* {#s-bnd069 <m-c7c59d} The project model identifies an unresolved legacy `#t-` marker as an unclassified test identity.
* {#s-bnd071 <arch,m-r3llz8} Relationship analysis distinguishes malformed, unresolved, and stale implementation, test-file, and hand-check references from resolving references.
* {#s-bnd032 <m-4c6636} Every Concord relationship whose target type is a specification statement is parsed with the stable `s-` identity and without a content-hash suffix.
* {#s-bnd034 <m-58bbc0} A reworded interactive-check statement invalidates a previously recorded pass for that check.
* {#s-bnd036 <arch} Test ownership analysis resolves each test file's owner lines and reports owners that are absent, malformed, or misplaced.
* {#s-bnd038 <m-4c6636} After the stamped-reference compatibility period, a stamped specification target is classified as malformed legacy syntax and a missing bare specification id is classified as dangling.
* {#s-bnd040 <arch} Guard resolution identifies guards that do not resolve and guards whose recorded hashes are stale against their target statements.
* {#s-bnd042 <m-b2shvm} A link to a well-formed statement id is unresolved when no active specification statement has that id.
* {#s-bnd044 <m-skitwz} The project relationship model follows statement roots and inclusions transitively when determining whether a statement descends from a superseded motive.
* {#s-bnd048 <m-f75zwe,m-1irlik} Concord's test-source model does not use test names to determine a test call's owner or proof relationships.
* {#s-bnd062 <arch} Relationship analysis classifies a reference as retyped when its target id is held by exactly one marker under a different type letter.
* {#s-bnd064 <m-b4h874} The relationship-index API exposes relationship data without depending on diagnostic report-rendering functions.
* {#s-bnd074 <arch} Worklist generation writes only the rendered worklist page to the requested output path, creating or replacing that file.
