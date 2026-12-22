# Sidecar Overlay

Statement ids: complete

* {#s-hux5ev <arch,m-6xfc3x} Every command that reads sidecar directives uses the same normalization and virtual-file representation. It retains a mapping from virtual lines to original target lines so source ranges and diagnostics refer to the target.
* {#s-wt7bpq <arch,m-6xfc3x,m-2xr2e6} A diff sidecar may place `@implements`, `@tested-by` and `@checks` groups at body locations and uses the same indentation and region rules as inline code relationships. For a test target whose reading cannot carry identity markers inline, the diff may instead add a standalone `#ut-` or `#it-` identity marker immediately before the test declaration. Concord associates that virtual marker with the following test call. An implementation sidecar carries a persistent `#im-` marker as a standalone addition immediately after its `@implements` group; the marker maps to no target line and does not change scope. Sidecar additions are Concord metadata and need not form valid source-language syntax; the target is never edited.
* {#s-yecw0i <m-sjwtwk,m-z254i5,m-diijit} **Contents.** A sidecar may be a unified diff that inserts Concord directive lines at locations in its target, using context lines only to locate insertions; it may not remove or change target content. It may also use the legacy directive-list format, with one directive per nonblank line. Legacy lists are normalized in memory to a synthetic diff inserting the directives at the start of the target.
* {#s-zby0sx <m-msemdh,m-0ctk3u} A `.concord` sidecar may carry `#im-` identity markers as insertion-only diff additions immediately after their corresponding complete virtual directive group, including adjacent `@tested-by` and `@checks` directives. The marker maps to no target source line and does not change the target's line numbers or the group's scope. A legacy directive-list sidecar associates its marker with its single file-wide `@implements` group.

* {#s-n6yjkn <m-sjwtwk,m-6xfc3x} The normalized virtual file has the target's original contents plus the sidecar's virtual directive lines. Concord never writes the virtual file or changes the target. Directive references and regions resolve against the target artifact; diagnostics name both the target and sidecar location when available.

{#s-c6h3r9 <arch} `fnTargetLineForVirtual(aOverlay, nVirtualLine)` returns the original target-line identity for a virtual source line, or `null` when the line is a sidecar directive.

## Scope separator

* {#s-n8f4qx <m-s9q4bc} An insertion-only unified-diff implementation sidecar may add the exact line `@------` as a scope separator. Concord retains it in the virtual file, excludes it from the parsed relationship directives, maps it to no target source line, and never writes it to the target artifact.
* {#s-a6c2vz <m-s9q4bc} Relationship groups following a sidecar scope separator use the ordinary source-region rules and cannot join the initial file-wide header group; a separator before the first source item therefore scopes following links to the first source region under those rules.
* {#s-t5x4n8 <m-s9q4bc} When used in an insertion-only unified-diff implementation sidecar, a scope separator is retained in the virtual file but excluded from relationship directives; a marker-only diff is rejected as containing no Concord directives, test-target sidecars reject the marker, and legacy directive-list sidecars keep their existing file-wide interpretation.
