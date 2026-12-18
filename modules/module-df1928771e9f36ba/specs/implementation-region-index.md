# Implementation region index

Statement ids: complete

## Purpose

Turn implementation directive groups into source regions with stable group identities.

## API

* {#s-5pv92m <arch} `fvaRegionScope(vaRef, sText, bFileWideHeader=false, vaHeaderRef=vaRef, bSide=false)` enriches parsed implementation references with the source ranges owned by their directive groups; sidecar line mapping is applied after this scope calculation.

## Dependencies

* {#p-7hdba8 >modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#code-references,specs/sidecar-source-mapping.md} `artifact-markers.md` defines implementation group scope, and `sidecar-source-mapping.md` defines original-line mapping for sidecar regions.
* `specs/project-source-reading.md` defines the implementation sources and original line locations supplied to the index.
* `specs/implementation-identity-index.md` supplies persistent implementation-group identities associated with parsed reference groups.
