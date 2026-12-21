# Immutable specification statements

Statement ids: complete

## Immutability

* {#s-89075f <m-100ceb,m-4c6636} A specification statement is immutable after it is created: its requirement text, statement id, roots, and statement flags are never edited in place.
* {#s-49e640 <m-100ceb,m-4c6636} When any part of a specification statement must change, remove the old statement and author a replacement statement with a new unique `#s-` id; never reuse the old id for the replacement.
* {#s-2a7d9c <m-e43adf} A newly authored statement id is an opaque unique value chosen from the six-character lowercase-letter-or-digit id space; the author checks it against all indexed ids and chooses another value on collision. Its value is not derived from statement text, so editing or moving other artifacts cannot recalculate it.
* {#s-31ec08 <m-4c6636} Moving an unchanged statement to another file or module preserves its existing id, text, roots, and flags.
* {#s-6518fa <m-4c6636} Deleting a statement removes its id from the active specification set; Concord creates no redirect, alias, or inferred replacement for that id.

## Deleted statements and their links

* {#s-2e7f59 <m-4c6636} A relationship that names a deleted specification id is dangling even when the author created a replacement statement; the replacement does not inherit the old id.
* {#s-l8v5cx <m-4c6636} `concord validate` refuses each dangling specification relationship and identifies it by source file, source line, relationship kind, and missing `#s-` id.
* {#s-7a11b1 <arch,m-4c6636} Concord never automatically redirects a dangling specification reference to a replacement based on text similarity, position, shared roots, or a supplied replacement list.

## Durable integrity records

* {#s-418c79 <m-8z7q2p} Concord stores a durable integrity hash for each specification statement id in the project-managed `.concord/specification-hashes.json` file; this file is committed with the project and is separate from links and disposable parse caches.
* {#s-c987d2 <m-8z7q2p} A statement integrity hash covers its stable `s-` id, exact statement text, normalized root ids, and statement flags, but excludes its file path and line location; moving an unchanged statement therefore preserves its hash.
* {#s-r8c2vn <m-8z7q2p} For statement integrity, exact statement text is canonicalized by replacing each well-formed inclusion that resolves to one active marker with that marker's bare stable id; the inclusion's written placeholder label or id spelling and any legacy content-hash suffix do not affect the integrity hash.
* {#s-aq7m4d <m-8z7q2p} The integrity hash includes the stable ids of the markers named by resolving inclusions and normalized roots, so changing an inclusion or root to name a different marker changes the hash even when the markers' text is identical.
* {#s-x3n6kf <m-8z7q2p} When `concord remap` assigns a stable id to a placeholder marker, it computes integrity hashes using the assigned id for resolving inclusions and roots before writing the remapped text, so replacing that placeholder with its assigned id preserves the integrity hash.
* {#s-k7b2mt <m-8z7q2p,m-4c6636} `concord remap` records a canonical integrity hash for a newly authored statement id that is not yet in the integrity file.
* {#s-xu3ma9 <m-8z7q2p} An integrity record created by ledger version 1 uses the version-1 hash algorithm; diagnostics, validation, and remap compare it only with that algorithm until remap migrates the record.
* {#s-r4d8qm <m-8z7q2p} Concord first compares a version-1 integrity record with the version-1 hash of the exact parser-produced statement text; a matching raw hash validates the record without whitespace normalization.
* {#s-n8p4va <m-8z7q2p} Only when the exact version-1 comparison differs may Concord retry after removing terminal whitespace from the parsed statement text; the retry changes no other text, root, or flag input and validates the record only when its hash matches.
* {#s-9v2k4f <arch} For active integrity records of any supported algorithm version, diagnostics, validation, and remap first compare the exact parser-produced marker text; only if that differs may they compare the exact raw marker span and then that span with terminal whitespace removed, allowing file-boundary separators to change without normalizing any other text, root, flag, or identity.
* {#s-4c2q9z <arch} Version-2 integrity hashes continue to use the exact parser-produced statement text; raw-span and terminal-whitespace alternatives are comparison-only compatibility checks and never replace or rewrite the saved hash.
* {#s-zd4t1n <m-8z7q2p} A version-2 integrity ledger records the hash algorithm version with each active or retired statement record, so a record remains verifiable using the algorithm that created its hash.
* {#s-p5n8w2 <arch} A version-2 statement-integrity record has status `active` or `retired`, a 64-character lowercase hexadecimal hash, and algorithm version 1 or 2; any invalid field is reported as an invalid specification integrity record for that statement id.
* {#s-k3m7q9 <arch} A specification-integrity ledger is valid only when its top-level version is 1 or 2 and `statements` is a non-null object that is not an array; malformed JSON or schema is reported with the ledger path and is never treated as an empty baseline.
* {#s-q3c7wx <m-8z7q2p} Before migrating an active version-1 record, remap tries the exact raw version-1 comparison first and the terminal-whitespace fallback only if the raw comparison differs; if both comparisons differ, it reports an immutability violation rather than treating a substantive change as an algorithm-version difference.
* {#s-t8m5qd <m-8z7q2p} When the version-1 hash matches, remap computes and stores the canonical version-2 hash from the in-memory post-assignment statement, including its final resolved target ids, then writes the remapped spec and ledger together.
* {#s-v3c8nj <m-8z7q2p} If any active version-1 statement fails its version-1 comparison, remap refuses the migration without changing specification files or the integrity ledger and identifies the changed statement.
* {#s-m4f9wx <m-8z7q2p} During ledger migration, retired records retain their saved hash, status, and algorithm version; remap does not infer or create replacement statements for them.
* {#s-e1w4a9 <m-8z7q2p,m-100ceb} When a recorded active statement id fails comparison with the hash algorithm recorded for it, `concord diagnostics` and `concord validate` report an immutability violation naming the id and current source location; `concord remap` refuses to replace that record.
* {#s-2130ed <m-8z7q2p} When a previously active statement id is absent, `concord remap` records it as retired and retains its last integrity hash; a retired id may not be reused for a new statement.
* {#s-813df2 <m-8z7q2p,m-4c6636} Deleting a statement is permitted and retires its integrity record; creating a replacement uses a different id and records the replacement's hash as a new active entry.
* {#s-6v2n8q <arch} `concord remap --restore-retired <s-id>` is an explicit recovery operation for a statement whose integrity record is retired and whose exact unchanged marker has been restored to the active specification set.
* {#s-7x4m9p <arch} Retired-statement recovery requires exactly one active marker with the requested id and an integrity hash equal to the retained retired-record hash under that record's saved algorithm version; the hash covers the id, exact statement text, normalized roots, and statement flags, while excluding file path and line location.
* {#s-c9w1h3 <arch} A successful retired-statement recovery changes only that integrity record's status from retired to active; it changes no specification content, links, other integrity records, or statement identity.
* {#s-1n4q7v <arch} In `.concord/specification-hashes.json`, successful recovery preserves the retired record's saved integrity hash and algorithm version, changes its status to `active`, and writes no separate restoration-history record.
* {#s-q2b7f5 <arch} When the requested id is unknown, active, duplicated in the indexed specification set, or its current marker does not match the retained hash, recovery refuses without changing project files or the integrity ledger and reports the id and reason.
* {#s-72ad21 <m-8z7q2p} For projects without an integrity file, the first `concord remap` creates the file from the current statements; this bootstrap records current content as the baseline and does not claim to detect edits made before the baseline existed.

## Human motives

* {#s-moti01 <m-moti11} A human motive is immutable after it is recorded: its stable `#m-` id and exact human-authored text are never edited in place.
* {#s-v8c3m1 <m-100ceb} When a human changes or clarifies recorded intent, record the changed or clarified intent as a new motive with a new stable `#m-` id.
* {#s-a4k7q2 <m-100ceb} When a new motive makes an earlier motive no longer applicable, the earlier motive's direct supersession relationship names the new motive.
* {#s-moti03 <arch} Concord stores a durable integrity hash for every motive id in the committed `.concord/motive-hashes.json`; the hash covers the stable id and exact motive text, and excludes file path, line location, and supersession metadata.
* {#s-moti04 <arch} `concord remap` creates integrity records for newly indexed motives and retires records for removed motives; it never replaces a recorded hash for an existing motive id.
* {#s-mig034 <arch} `concord diagnostics` and `concord validate` report a missing motive-hash ledger when at least one motive is indexed, and report malformed, changed, duplicated, and retired motive identities using the source location and applicable ledger path.
* {#s-moti06 <arch} When a recorded motive id has changed text, remap refuses to update the motive ledger and directs the author to preserve the old motive and add a new id.
* {#s-moti07 <arch} A first `concord remap` creates the motive integrity baseline from the currently indexed motives and does not claim to detect edits made before that baseline existed.
* {#s-mig021 <m-moti11} `concord migrate strip-motive-hashes` uses a deterministic source transformation to remove legacy content-hash suffixes from references to `#m-` ids across Concord-readable project files; it does not change motive ids or motive text, and it reports the files and references changed.
* {#s-mig022 <arch} The hash-stripping migration first verifies existing specification integrity records, then preserves the specification statements' integrity baseline while changing only hash-qualified motive references to their bare stable ids.
* {#s-mig023 <arch} After the hash-stripping migration, Concord rejects hash-qualified motive references; `concord migrate strip-motive-hashes` is idempotent and may be rerun to finish files added during the migration.
