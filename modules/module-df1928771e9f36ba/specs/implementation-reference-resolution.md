# Implementation reference resolution

Statement ids: complete

## Purpose

Resolve references carried by indexed implementation regions to their specification, test, and human-check targets.

## API

* {#s-bqb2j0 <arch} `faResolvedForCodeRef(aModel, aRef)` resolves one already-parsed code reference against the indexed model.
* {#s-kdmfml <arch} `faResolvedForTestedByRef(aModel, aRef, vaTestPath)` resolves one already-parsed `@tested-by` reference against the indexed test units and optional test paths.
* {#s-cwh5k5 <arch} `fvaCodeReferenceResolved(aModel, {fvaCodeReferenceForFile, faResolvedForCodeRef, faResolvedForTestedByRef, faLineForId})` obtains code directives from each raw `aModel.vaCode` source and its language and sidecar mappings, resolves parsed records with the per-reference resolvers, returns the resolved references, test `@implements` references, and misplaced test references, and mutates `aModel.vaCodeRef` to the resolved implementation references.
* {#s-0lutrv <arch} Code-reference parsing and source scoping remain relationship-index composition; these resolvers do not parse source text, calculate directive-group scope, or infer behavioral coverage beyond recorded relationships.
* {#s-3qxx5r <arch,m-2xr2e6} A malformed or unresolved reference contributes no link from its directive group to the source region; other references in that group that resolve remain effective.

## Dependencies

* {#p-egnbbz >modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#code-references,modules/module-df1928771e9f36ba/specs/concord-core/artifact-model.md#the-three-way-map} The artifact marker and model specifications define implementation, test-unit, and interactive-check relationships.
* {#p-1ltr8i >modules/module-df1928771e9f36ba/specs/implementation-region-index.md} `implementation-region-index.md` defines the source regions and identities consumed by this provider.
* `specs/implementation-reference-parsing.md` defines the parser provider used to collect source references for `fvaCodeReferenceResolved`.
* `specs/artifact-target-resolution.md` defines the line lookup provider used to map resolved references to indexed source locations.
