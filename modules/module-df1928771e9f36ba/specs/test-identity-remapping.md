# Test identity remapping

Statement ids: complete

## Purpose

Assign stable identities to legacy test declarations during an explicit remap.

## API

* {#s-9aax1a <arch} `faAssignTestIdentity(reader, aModel, minter)` returns `{maLegacyTarget, vsOutput}` and writes assigned stable test-identity markers through the reader.
* {#s-04499s <arch} For an inline test declaration, `faAssignTestIdentity` uses the selected language reader's `fInsertTestIdentity(sText,aCall,sId)`; when the declaration is carried by an eligible sidecar, it writes the replacement through the reader's `fsDiffForOverlay(sTextTarget,sPath,sTextVirtual,vnLineMap)` capability.
* {#s-1u0xd1 <arch} If an inline test needs a new identity and its selected language reader has no `fInsertTestIdentity`, `faAssignTestIdentity` reports the test path and writes no source or sidecar file.
* {#s-vk5myd <arch} If one test-sidecar source line would receive identities for more than one test unit, `faAssignTestIdentity` reports the path and original line and writes no sidecar file.
* {#s-9cq3pa <arch} **Legacy test identities with a kind.** For a legacy
  `{#t-xxxxxx kind=unit}` or `{#t-xxxxxx kind=integration}` marker,
  `concord remap` keeps the six-character id, changes the prefix to `#ut-`
  or `#it-`, and updates resolving references.
* {#s-b1hxck <m-gd4p2n,m-crpm38} A `{#ut-?}` or `{#it-?}` marker is a placeholder for the corresponding stable test-unit id, and `concord remap` assigns it once.
* {#s-m6o3w8 <m-gd4p2n,m-crpm38} `concord remap` preserves every valid existing `#ut-` or `#it-` id.
* {#s-96pfa4 <m-c7c59d} `concord remap` migrates a legacy `#t-<id>` marker with `kind=unit` to `#ut-<id>` and one with `kind=integration` to `#it-`, preserving the six-character id.
* {#s-noboua <m-c7c59d} `concord remap` removes the legacy `kind` attribute from each migrated test marker.
* {#s-ph4exx <m-c7c59d} With no resolving `@tested-by` link, unresolved links, or conflicting module evidence, `concord remap` preserves the legacy marker and its references.
* {#s-5nuz89 <m-c7c59d} With no resolving `@tested-by` link, unresolved links, or conflicting module evidence, `concord remap` reports that a human must classify the test.
* {#s-k3y8d5 <m-sjwtwk} `concord remap` assigns missing stable test identities in eligible test sidecars and rewrites each resolvable legacy `@tested-by <path>#tu-<hash>` reference in readable code or sidecars to `@tested-by #ut-xxxxxx` or `@tested-by #it-xxxxxx`, according to the resolved test identity.

## Dependencies

* `specs/test-identity-analysis.md` defines parsed test declarations and identity classification.
* `specs/artifact-id-minting.md` defines the ID minter.
* `specs/project-source-reading.md` defines the reader write boundary.
