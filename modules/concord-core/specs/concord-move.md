# Concord move

Statement ids: complete

* {#s-b6f3k9 <arch,m-mv2b7q} When multiple marker payloads are appended to one destination, Concord preserves each payload's bytes and inserts a line separator only when needed to keep adjacent payloads on distinct lines.
* {#s-b9v5cz <m-mv2b7q} A valid batch appends payloads to each destination in command-line order, creating missing parent directories and files. It adds only the line separation needed to keep appended payloads distinct; payload bytes themselves remain unchanged.
* {#s-c7f3ab <m-mv2b7q} A move carries the selected tag marker and the complete byte span assigned to it by the existing parser or index; it does not regenerate marker text or normalize payload bytes. Specification, motive, guidance, interactive-check and pointer markers carry their marker through the byte immediately before the next parsed marker in the same source artifact, or the end of that artifact.
* {#s-d5w8ka <m-mv2b7q} After a successful batch, the command reports every moved tag, its original file and location, and its destination file and resulting location. On failure it reports the offending tag or path and makes no project-file changes.

## Command ownership

* {#s-5y3brj <arch} The exact argument `--help` prints the `concord move` usage to stdout and exits 0 without reading or changing project files.
* {#s-e3q7mk <m-mv2b7q} Before writing, the command resolves every tag and span, validates every source and destination, and constructs all resulting file contents in memory. A tag may appear only once in a batch; duplicate or conflicting moves, an ambiguous or overlapping span, a move to its own source file, or a destination that is also a source in the same batch refuses the entire batch without changing files.
* {#s-f4d8qy <m-mv2b7q} A tag argument is a parsed Concord identity beginning with `#` (`#m-`, `#s-`, `#g-`, `#i-`, `#p-`, `#im-`, `#ut-` or `#it-`); an argument beginning with `#` that does not match one of those forms is malformed. A destination is a nonempty project-relative file path and cannot begin with `#` or `--`.
* {#s-h4t6cp <m-mv2b7q} Moving a payload preserves its bytes, identity, roots, flags and meaningful indentation. The command changes no link, import, reference, implementation behavior, test behavior or other unrelated content.

## Destinations and batch validation

* {#s-j2w8rd <m-mv2b7q} Destinations are project-relative file paths that remain within the project root after normalization; absolute paths, paths escaping the root, directories, unreadable sources and destinations that cannot be written are invalid.
* {#s-k8m2vx <m-mv2b7q} Before applying a move, Concord reparses the projected source and destination contents and verifies that every unmoved marker retains its identity and integrity hash. If removing a marker would change a neighboring immutable specification or motive payload, the move is rejected with guidance to include the affected parsed span in the batch or choose a boundary that preserves it.
* {#s-7c4a91 <arch} When projected parsing differs from a recorded marker hash only by trailing whitespace accepted by the specification-integrity checker, the move treats that marker as unchanged; any other difference in immutable text, roots, or flags refuses the batch.
* {#s-m3b8qp <m-mv2b7q} The syntax is `concord move <tag> [<tag> ...] <destination-file> [<tag> [<tag> ...] <destination-file> ...]`. One or more tags form a group, and the first destination filename ends that group; the next tag begins the next group.
* {#s-n6x4tw <m-mv2b7q} The command stages all changed contents before replacing any project file. If staging or replacement fails, it restores every original file and removes files created by the batch, so a reported failure does not leave a partially applied move.
* {#s-8q1m3f <arch} If replacement fails and rollback also fails, Concord reports the original failure and each path it could not restore. A backup that still contains an original file is retained at the reported backup path; Concord removes newly created destinations where possible.

## Sidecars and reporting

* {#s-p6k2nw <m-mv2b7q} Every tag resolves through Concord’s parsed project index to exactly one artifact entry. A missing or ambiguous entry is an error and the batch makes no changes.

## Payload spans

* {#s-cm7d2e <m-90e617} Projected integrity compares projected artifacts with a fresh parse of the current source tree; it must not use lookup-cache payloads as the pre-change baseline, so stale unrelated cached payloads cannot alone refuse a transaction.

* {#s-r4h8n2 <m-mv2b7q} `move` is a canonical Concord command dispatched by the master `concord` program to one focused command handler.
* {#s-r9d4vx <m-mv2b7q} Every group contains at least one tag and one destination, and the invocation contains at least one complete group. Malformed grouping or an argument that cannot be parsed as either a tag or destination prints `concord move` usage to stderr and exits 2 without changing files.
* {#s-u4j7da <m-mv2b7q} Every move involving a tag represented through a `.concord` sidecar is rejected before writing, including file-wide groups. The command leaves both sidecars and their underlying targets unchanged; sidecar moves are supported only after source and destination overlays can be rewritten without changing virtual directive placement or target-file bytes.
* {#s-v8m2qf <m-mv2b7q} `concord move` is the command for moving indexed Concord tags and their associated payloads between project files; it does not rewrite references or perform unrelated refactoring.
* {#s-x5n9qw <m-mv2b7q} An implementation identity carries its associated complete `@implements` directive group and the source region owned by that group under the implementation-region rules; a test identity carries its identity marker and the exact parsed test-unit declaration span. A move whose parsed span overlaps another requested move, cannot be mapped to original bytes, or is not uniquely bounded is ambiguous and refuses the whole batch.
* {#s-36fbc1 <arch} When multiple requested tags resolve to the exact same source path and byte span and have the same destination, Concord moves that shared payload once while preserving every requested marker. Partial overlap or an identical span assigned to different destinations remains an ambiguity and refuses the whole batch.
* {#s-9011d6 <arch} When requested spans from the same source path and destination are nested and have the same artifact kind, Concord moves the containing payload once, preserves every nested identity, and reports each tag at its relative destination location. Partial overlap or nested spans assigned to different destinations or artifact kinds remain ambiguous and refuse the whole batch.
* {#s-x8m4q2 <arch,m-mv2b7q} For a marker in a Markdown list item, the moved span begins at the list marker that introduces the selected identity and ends before the list marker that introduces the next parsed identity, so moving an item does not leave an orphan list marker in either file.
* {#s-a43d91 <arch} When a test unit has an immediately preceding contiguous `@proves` directive group, including intervening blank lines, Concord carries that group with the moved test-unit span so the proof relationship is not left behind.
* {#s-a43d93 <arch} When a region-scoped implementation or test group is moved into an empty source file, Concord inserts the target language's header separator before the group so it remains region-scoped and does not become file-wide.
* {#s-z8t5q2 <arch} If Concord has no known header separator for an empty destination that must preserve a region-scoped implementation or test group, the move refuses before writing and reports that it cannot preserve the group scope.
* {#s-a43d94 <arch} When appending moved specification or motive markers, Concord inserts no bytes after an immutable marker payload; its source span already includes the exact trailing bytes recorded in its integrity hash.
* {#s-f2d816 <m-f2d814} Concord may append a moved payload to a destination that already contains parsed tags when the complete projected batch reparses successfully and proves that every pre-existing unmoved identity, payload, scope, and immutable integrity hash is unchanged; otherwise it rejects the entire batch without writing files.

* {#s-rm0010 <m-q7f9kd} A failed lookup, reference check, span check, projected-integrity check, cache invalidation, staging, or file replacement makes no source-file changes; the command reports the failure and exits nonzero.

## Dependencies

* `specs/concord-move.md` defines shared tag spans, project paths, projected integrity, and atomic replacement.
* `specs/relationship-index.md` defines indexed cross-artifact relationships.
* `specs/project-wide-indexes.md` defines persistent index invalidation and rebuilding.
