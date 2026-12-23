# Concord tag retrieval

Statement ids: complete

## Purpose

Retrieve the complete content and source location of indexed Concord tags efficiently.

## API


* {#s-o0s1t6 <m-x6ducn} The tag-retrieval interface is provided by `scripts/tag-retrieval.js` and resolves tags through the indexed relationship model.
* {#s-iprfr8 <m-n38bsc} Every indexed Concord tag, including specification, motive, guidance, pointer, definition, interactive-check, test-unit and implementation-region tags, has retrievable content and a project-relative source range (`specs/concord-process.md`, Where Concord lives).
* {#s-93ho05 <m-n38bsc} For a marker tag, `get` returns the complete text covered by its marker with the marker syntax omitted; for a test-unit or implementation-region tag, it returns the complete source text of that unit or owned region.
* {#s-fby4i7 <m-n38bsc} The persistent tag index records each tag's full content and source range per source file, and reuses those entries across `concord get` and `concord find` invocations.
* {#s-s5zllo <m-n38bsc} Each lookup checks indexed source-file size and modification time; a changed file invalidates and rebuilds only that file's index entries, while entries for unchanged files remain reusable.
* {#s-u70hpl <m-n38bsc} The index drops entries for removed or renamed files and refreshes when project settings, language readings or Concord parsing rules change.
* {#s-j9r2c4 <arch} Tag-retrieval cache invalidation uses the same ordered parser-module source-byte inventory as the parsed-source cache, so changes to a behavior-affecting parser or source reader refresh the tag index.
* {#s-hp8jms <m-n38bsc} A tag backed by a `.concord` sidecar resolves to its target artifact's content and original target line range, not to the sidecar's virtual line numbers.
* {#s-5d9c8a <m-mv2b7q} An indexed marker's raw byte span starts at its marker token and ends immediately before the next parsed marker in that source artifact, or at the end of the artifact if no later marker exists; trailing whitespace and blank lines before the next marker belong to the span.

## Dependencies

* `specs/project-source-reading.md` defines source access for indexed tags.
* `specs/relationship-index.md` defines the index resolved by `get` and `find`.
* `specs/parser-module-inventory.md` defines the shared source-byte inventory used to detect parser-rule changes.
