# Artifact parsing

Statement ids: complete

## Purpose

Parse configured source text and sidecar views into typed Concord artifact records.

## API

* {#p-462bca >modules/concord-core/specs/artifact-markdown-structure.md,modules/concord-core/specs/artifact-reference-syntax.md} The named helper objects that supply structure and reference-token syntax.
* {#p-kbind7 >modules/concord-core/specs/artifact-target-syntax.md} The reference-syntax provider uses the reusable target-form classifier instead of maintaining a second target syntax grammar.
* {#p-48219a >modules/artifact-model/specs/artifact-markdown-structure.md,modules/artifact-model/specs/artifact-reference-syntax.md} The `artifact-markdown-structure` and `artifact-reference-syntax` modules supply the parser's structural and token-recognition operations.
