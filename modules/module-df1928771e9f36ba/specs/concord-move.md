# Concord move

Statement ids: complete

* {#s-b6f3k9 <arch,m-mv2b7q} When multiple marker payloads are appended to one destination, Concord preserves each payload's bytes and inserts a line separator only when needed to keep adjacent payloads on distinct lines.
* {#s-b9v5cz <m-mv2b7q} A valid batch appends payloads to each destination in command-line order, creating missing parent directories and files. It adds only the line separation needed to keep appended payloads distinct; payload bytes themselves remain unchanged.
* {#s-c7f3ab <m-mv2b7q} A move carries the selected tag marker and the complete byte span assigned to it by the existing parser or index; it does not regenerate marker text or normalize payload bytes. Specification, motive, guidance, interactive-check and pointer markers carry their marker through the byte immediately before the next parsed marker in the same source artifact, or the end of that artifact.
* {#s-d5w8ka <m-mv2b7q} After a successful batch, the command reports every moved tag, its original file and location, and its destination file and resulting location. On failure it reports the offending tag or path and makes no project-file changes.

## Command ownership

* {#s-e3q7mk <m-mv2b7q} Before writing, the command resolves every tag and span, validates every source and destination, and constructs all resulting file contents in memory. A tag may appear only once in a batch; duplicate or conflicting moves, an ambiguous or overlapping span, a move to its own source file, or a destination that is also a source in the same batch refuses the entire batch without changing files.
* {#s-f4d8qy <m-mv2b7q} A tag argument is a parsed Concord identity beginning with `#` (`#m-`, `#s-`, `#g-`, `#i-`, `#p-`, `#im-`, `#ut-` or `#it-`); an argument beginning with `#` that does not match one of those forms is malformed. A destination is a nonempty project-relative file path and cannot begin with `#` or `--`.
* {#s-h4t6cp <m-mv2b7q} Moving a payload preserves its bytes, identity, roots, flags and meaningful indentation. The command changes no link, import, reference, implementation behavior, test behavior or other unrelated content.

## Destinations and batch validation

* {#s-j2w8rd <m-mv2b7q} Destinations are project-relative file paths that remain within the project root after normalization; absolute paths, paths escaping the root, directories, unreadable sources and destinations that cannot be written are invalid.
* {#s-k8m2vx <m-mv2b7q} Before applying a move, Concord reparses the projected source and destination contents and verifies that every unmoved marker retains its identity and integrity hash. If removing a marker would change a neighboring immutable specification or motive payload, the move is rejected with guidance to include the affected parsed span in the batch or choose a boundary that preserves it.
* {#s-m3b8qp <m-mv2b7q} The syntax is `concord move <tag> [<tag> ...] <destination-file> [<tag> [<tag> ...] <destination-file> ...]`. One or more tags form a group, and the first destination filename ends that group; the next tag begins the next group.
* {#s-n6x4tw <m-mv2b7q} The command stages all changed contents before replacing any project file. If staging or replacement fails, it restores every original file and removes files created by the batch, so a reported failure does not leave a partially applied move.

## Sidecars and reporting

* {#s-p6k2nw <m-mv2b7q} Every tag resolves through Concord’s parsed project index to exactly one artifact entry. A missing or ambiguous entry is an error and the batch makes no changes.

## Payload spans

* {#s-r4h8n2 <m-mv2b7q} `move` is a canonical Concord command dispatched by the master `concord` program to one focused command handler.
* {#s-rm0012 <m-c4n8zp} After a successful move, Concord clears its parsed-source, tag-location, and relationship-index caches before reporting success, so later commands rebuild locations and relationships from the moved files.

## Dependencies

* `specs/command-architecture.md` defines canonical command ownership and dispatch.
* `specs/artifact-parsing.md`, `specs/relationship-index.md`, `specs/implementation-region-index.md`, `specs/test-source-parser.md` and `specs/sidecar-source-mapping.md` define the parsed entries and source spans consumed by `move`.
* {#s-r9d4vx <m-mv2b7q} Every group contains at least one tag and one destination, and the invocation contains at least one complete group. Malformed grouping or an argument that cannot be parsed as either a tag or destination prints `concord move` usage to stderr and exits 2 without changing files.
* {#s-u4j7da <m-mv2b7q} Every move involving a tag represented through a `.concord` sidecar is rejected before writing, including file-wide groups. The command leaves both sidecars and their underlying targets unchanged; sidecar moves are supported only after source and destination overlays can be rewritten without changing virtual directive placement or target-file bytes.
* {#s-v8m2qf <m-mv2b7q} `concord move` is the command for moving indexed Concord tags and their associated payloads between project files; it does not rewrite references or perform unrelated refactoring.
* {#s-x5n9qw <m-mv2b7q} An implementation identity carries its associated complete `@implements` directive group and the source region owned by that group under the implementation-region rules; a test identity carries its identity marker and the exact parsed test-unit declaration span. A move whose parsed span overlaps another requested move, cannot be mapped to original bytes, or is not uniquely bounded is ambiguous and refuses the whole batch.
* {#s-x8m4q2 <arch,m-mv2b7q} For a marker in a Markdown list item, the moved span begins at the list marker that introduces the selected identity and ends before the list marker that introduces the next parsed identity, so moving an item does not leave an orphan list marker in either file.
