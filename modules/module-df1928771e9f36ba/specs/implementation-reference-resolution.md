# Implementation reference resolution

Statement ids: complete

## Purpose

Resolve references carried by indexed implementation regions to their specification, test, and human-check targets.

## API

* {#p-egnbbz >modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-markers.md#code-references,modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-model.md#the-three-way-map} The artifact marker and model specifications define implementation, test-unit, and interactive-check relationships.
* {#p-1ltr8i >modules/module-df1928771e9f36ba/specs/implementation-region-index.md} `implementation-region-index.md` defines the source regions and identities consumed by this provider.
* {#p-148d55 >modules/module-df1928771e9f36ba/project-index/specs/implementation-reference-parsing.md} `specs/implementation-reference-parsing.md` defines the parser provider used to collect source references for `fvaCodeReferenceResolved`.
* {#p-108902 >modules/module-df1928771e9f36ba/project-index/specs/artifact-target-resolution.md} `specs/artifact-target-resolution.md` defines the line lookup provider used to map resolved references to indexed source locations.
