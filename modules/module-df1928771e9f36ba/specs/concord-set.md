# Concord set

Statement ids: complete

## Command

* {#s-r3q8vm <m-z7q4c2} `concord set <tag> <file> <string>` sets one parsed artifact payload in a project-relative file; the string argument is the complete replacement or new payload, including exactly one occurrence of the requested Concord identity.
* {#s-k8n2dx <m-z7q4c2} `set` resolves the requested tag and source span from the current project index, or recognizes a new identity only when the supplied payload parses as exactly one artifact of the requested kind with that identity.
* {#s-v4c7mt <m-z7q4c2} When the requested tag already exists in the indicated file, `set` replaces exactly its parser-assigned payload span with the supplied payload bytes; when it exists in another file, `set` refuses and directs the caller to `concord move`.
* {#s-b9x5qa <m-z7q4c2} When the requested tag is new, `set` appends the supplied payload to the indicated destination, creating parent directories and adding only the line separation needed to keep payload bytes distinct.
* {#s-u6h3pw <m-z7q4c2} The supplied payload is preserved byte-for-byte. Concord does not rewrite identifiers, roots, flags, links, indentation, or unrelated source text while setting it.
* {#s-f2m7kc <m-z7q4c2} `set` rejects malformed or duplicate identities, unknown existing tags, ambiguous spans, invalid or escaping paths, unsupported artifact kinds, overlapping output, and payloads whose parsed identity or kind differs from the requested tag; refusal changes no project file.
* {#s-c7d4nx <m-z7q4c2} Specification and motive payloads are immutable under `set`: an existing #s- or #m- payload may only be set to byte-identical content; changing its text, roots, or flags requires removal followed by a new identity.
* {#s-p6w2hr <m-z7q4c2} Before writing, `set` validates projected parses, artifact uniqueness, immutable integrity, module placement, and atomic replacement for all affected files; failure leaves every source file unchanged.
* {#s-y3k8vd <m-z7q4c2} A successful `set` reports the tag and old and new file and line locations, then records the changed tag and file as dirty for incremental validation and coverage.

## Dispatch and persistence

* {#s-e8r5jq <m-z7q4c2} `set` is a canonical command dispatched by `concord` to one focused command handler and reuses Concord's project index, parsed spans, integrity checks, and transactional replacement.
* {#s-h5u2fz <m-z7q4c2} The dirty worklist is a versioned project-local cache record containing normalized project-relative file paths and stable tag identities; records are deduplicated and atomically replaced.
* {#s-a9c4bw <m-z7q4c2} `set`, `move`, and `remove` add their changed files, requested tags, and parsed identities added or removed by the operation to the dirty worklist only after their source-file transaction succeeds.

## Dependencies

* `specs/concord-move.md` defines shared span validation and transactional file replacement.
* `specs/concord-remove.md` defines relationship-safe removal and dirty tracking.
* `specs/incremental-validation.md` defines dirty-worklist validation.
* `specs/parse-cache.md` defines parsed-source cache behavior.
