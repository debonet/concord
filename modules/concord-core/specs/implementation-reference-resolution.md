# Implementation reference resolution

Statement ids: complete

## Purpose

Resolve references carried by indexed implementation regions to their specification, test, and human-check targets.

## API

* {#p-egnbbz >modules/artifact-model/specs/artifact-reference-syntax.md,modules/artifact-model/specs/artifact-model-core-boundary.md} The artifact marker and model specifications define implementation, test-unit, and interactive-check relationships.
* {#p-1ltr8i >modules/concord-core/specs/implementation-region-index.md} `implementation-region-index.md` defines the source regions and identities consumed by this provider.
* {#p-148d55 >modules/project-index/specs/implementation-reference-parsing.md} `specs/implementation-reference-parsing.md` defines the parser provider used to collect source references for `fvaCodeReferenceResolved`.
* {#p-108902 >modules/project-index/specs/artifact-target-resolution.md} `specs/artifact-target-resolution.md` defines the line lookup provider used to map resolved references to indexed source locations.
