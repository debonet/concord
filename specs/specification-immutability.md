# Immutable specification statements

Statement ids: complete

## Immutability

* {#s-89075f <m-100ceb@cd4eb41,m-4c6636@bf72a32} A specification statement is immutable after it is created: its requirement text, statement id, roots, and statement flags are never edited in place.
* {#s-49e640 <m-100ceb@cd4eb41,m-4c6636@bf72a32} When any part of a specification statement must change, remove the old statement and author a replacement statement with a new unique `#s-` id; never reuse the old id for the replacement.
* {#s-2a7d9c <m-e43adf@16585ad} A newly authored statement id is an opaque unique value chosen from the six-character lowercase-letter-or-digit id space; the author checks it against all indexed ids and chooses another value on collision. Its value is not derived from statement text, so editing or moving other artifacts cannot recalculate it.
* {#s-31ec08 <m-4c6636@bf72a32} Moving an unchanged statement to another file or module preserves its existing id, text, roots, and flags.
* {#s-6518fa <m-4c6636@bf72a32} Deleting a statement removes its id from the active specification set; Concord creates no redirect, alias, or inferred replacement for that id.

## Deleted statements and their links

* {#s-2e7f59 <m-4c6636@bf72a32} A relationship that names a deleted specification id is dangling even when the author created a replacement statement; the replacement does not inherit the old id.
* {#s-d2n4qy <m-4c6636@bf72a32} `concord diagnostics` identifies each dangling specification relationship by source file, source line, relationship kind, and missing `#s-` id.
* {#s-l8v5cx <m-4c6636@bf72a32} `concord validate` refuses each dangling specification relationship and identifies it by source file, source line, relationship kind, and missing `#s-` id.
* {#s-r3w7mp <m-4c6636@bf72a32} For a dangling specification relationship, Concord's diagnostic directs the agent to inspect the original obligation, retarget the relationship only when it still applies to a current statement, or remove it when no current statement supports it.
* {#s-7a11b1 <arch,m-4c6636@bf72a32} Concord never automatically redirects a dangling specification reference to a replacement based on text similarity, position, shared roots, or a supplied replacement list.

## Durable integrity records

* {#s-418c79 <m-8z7q2p@494371c} Concord stores a durable integrity hash for each specification statement id in the project-managed `.concord/specification-hashes.json` file; this file is committed with the project and is separate from links and disposable parse caches.
* {#s-c987d2 <m-8z7q2p@494371c} A statement integrity hash covers its stable `s-` id, exact statement text, normalized root ids, and statement flags, but excludes its file path and line location; moving an unchanged statement therefore preserves its hash.
* {#s-r8c2vn <m-8z7q2p@494371c} For statement integrity, exact statement text is canonicalized by replacing each well-formed inclusion that resolves to one active marker with that marker's bare stable id; the inclusion's written placeholder label or id spelling and any legacy content-hash suffix do not affect the integrity hash.
* {#s-aq7m4d <m-8z7q2p@494371c} The integrity hash includes the stable ids of the markers named by resolving inclusions and normalized roots, so changing an inclusion or root to name a different marker changes the hash even when the markers' text is identical.
* {#s-x3n6kf <m-8z7q2p@494371c} When `concord remap` assigns a stable id to a placeholder marker, it computes integrity hashes using the assigned id for resolving inclusions and roots before writing the remapped text, so replacing that placeholder with its assigned id preserves the integrity hash.
* {#s-k7b2mt <m-8z7q2p@494371c,m-4c6636@bf72a32} `concord remap` records a canonical integrity hash for a newly authored statement id that is not yet in the integrity file.
* {#s-xu3ma9 <m-8z7q2p@494371c} An integrity record created by ledger version 1 uses the version-1 hash algorithm; diagnostics, validation, and remap compare it only with that algorithm until remap migrates the record.
* {#s-r4d8qm <m-8z7q2p@494371c} Concord first compares a version-1 integrity record with the version-1 hash of the exact parser-produced statement text; a matching raw hash validates the record without whitespace normalization.
* {#s-n8p4va <m-8z7q2p@494371c} Only when the exact version-1 comparison differs may Concord retry after removing terminal whitespace from the parsed statement text; the retry changes no other text, root, or flag input and validates the record only when its hash matches.
* {#s-mp4v6c <m-8z7q2p@494371c} Terminal-whitespace normalization is limited to version-1 compatibility checks and is not applied to canonical version-2 integrity hashes.
* {#s-zd4t1n <m-8z7q2p@494371c} A version-2 integrity ledger records the hash algorithm version with each active or retired statement record, so a record remains verifiable using the algorithm that created its hash.
* {#s-q3c7wx <m-8z7q2p@494371c} Before migrating an active version-1 record, remap tries the exact raw version-1 comparison first and the terminal-whitespace fallback only if the raw comparison differs; if both comparisons differ, it reports an immutability violation rather than treating a substantive change as an algorithm-version difference.
* {#s-t8m5qd <m-8z7q2p@494371c} When the version-1 hash matches, remap computes and stores the canonical version-2 hash from the in-memory post-assignment statement, including its final resolved target ids, then writes the remapped spec and ledger together.
* {#s-v3c8nj <m-8z7q2p@494371c} If any active version-1 statement fails its version-1 comparison, remap refuses the migration without changing specification files or the integrity ledger and identifies the changed statement.
* {#s-m4f9wx <m-8z7q2p@494371c} During ledger migration, retired records retain their saved hash, status, and algorithm version; remap does not infer or create replacement statements for them.
* {#s-e1w4a9 <m-8z7q2p@494371c,m-100ceb@cd4eb41} When a recorded active statement id fails comparison with the hash algorithm recorded for it, `concord diagnostics` and `concord validate` report an immutability violation naming the id and current source location; `concord remap` refuses to replace that record.
* {#s-2130ed <m-8z7q2p@494371c} When a previously active statement id is absent, `concord remap` records it as retired and retains its last integrity hash; a retired id may not be reused for a new statement.
* {#s-813df2 <m-8z7q2p@494371c,m-4c6636@bf72a32} Deleting a statement is permitted and retires its integrity record; creating a replacement uses a different id and records the replacement's hash as a new active entry.
* {#s-72ad21 <m-8z7q2p@494371c} For projects without an integrity file, the first `concord remap` creates the file from the current statements; this bootstrap records current content as the baseline and does not claim to detect edits made before the baseline existed.
