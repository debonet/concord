# Artifact Model and Core Boundary: Core

Statement ids: complete

## Purpose

Core commands report and transform the parsed artifact semantics exposed by Artifact Model.

* {#s-ym12bf <arch,m-k55xs4} The provenance report identifies motive-root and explicit architect-root failures and lists architect-rooted motives for human ratification.
* {#s-jgzh0j <arch} Diagnostics reports each unclosed specification fence with the specification, opening line number, and opening text.
* {#s-tahhc8 <m-k55xs4} The motive-root query lists every statement derived from the selected motive, including statements reached through its recorded root relationship.
* {#s-5swn88 <m-xjun0a} Guidance query output identifies guidance delivered through prompts separately from guidance cited by code.
* {#s-odxaba <arch} Query and coverage reports treat guard relationships as distinct from proof relationships and do not count a guard as a proof.
* {#s-j52fzc <arch} The remap command assigns fresh ids to eligible placeholders and reports any inability to produce a unique id without changing unrelated marker text.
* {#s-lo1pbt <m-k55xs4} Diagnostics reports each unresolved pointer with its specification, source line, pointer id, written target, and resolution reason.
* {#s-v8cf2q <arch} Diagnostics reports each malformed pointer marker in category (6), identifying the specification and source line.
* {#s-odp4bm <arch} Diagnostics reports a malformed inclusion with its specification, source line, written inclusion, and reason, while keeping the containing marker in the marker-valid category.
* {#s-d8499h <arch} Diagnostics reports each duplicate marker body and identifies every marker location participating in the duplicate.
* {#s-16fklq <m-4c6636} After the legacy compatibility period, diagnostics reports a hash-qualified specification relationship as malformed legacy syntax and does not emit a hash-based stale-link finding for specification targets.
* {#s-bi88st <m-4c6636} Remapping and validation preserve the distinction between a missing statement id and a malformed legacy hash-qualified reference.
* {#s-m4ahce <arch} A malformed or unresolved artifact relationship is reported with its source location and the applicable failure category.
