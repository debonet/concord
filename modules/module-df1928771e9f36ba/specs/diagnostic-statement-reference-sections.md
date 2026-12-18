# Diagnostic statement and reference sections

Statement ids: complete

## Purpose

Render diagnostic sections for specification statements, pointers, and artifact references.

## API

* {#p-d1agn1 >modules/module-df1928771e9f36ba/specs/diagnostic-rendering.md} Shared section-rendering and report-composition contract.

## Observable Behaviour

* {#s-d2n4qy <m-4c6636} `concord diagnostics` identifies each dangling specification relationship by source file, source line, relationship kind, and missing `#s-` id.
* {#s-efa04a <m-4c6636} If no active statement holds a well-formed `s-xxxxxx` target, Concord reports a dangling specification reference with the source file, line, relationship kind, and missing id; a replacement statement does not resolve the old id.
* {#s-r3w7mp <m-4c6636} For a dangling specification relationship, Concord's diagnostic directs the agent to inspect the original obligation, retarget the relationship only when it still applies to a current statement, or remove it when no current statement supports it.
* {#s-d4m8y2 <m-4c6636} `concord diagnostics` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* {#s-e7n2k5 <m-4c6636} `concord validate` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* {#s-e6klm5 <arch,m-6pxcni,m-2xr2e6} The command reports (33) each malformed, unresolved or stale code reference, naming its implementation file, target line range where applicable, directive location and target.
* {#s-tghouh <arch,m-r3llz8} Malformed, unresolved and stale implementation, test-file and hand-check references are reported with the implementation path, line and target.

## Dependencies

* `specs/specification-links.md` defines specification references and dangling targets.
* `specs/artifact-markers.md` defines pointer and reference markers.
* `specs/diagnostic-rendering.md` defines how sections are composed into the command report.
