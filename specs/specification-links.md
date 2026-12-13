# Stable specification links

Statement ids: complete

## Canonical links

* {#s-7feec8 <m-4c6636@bf72a32} A Concord relationship that targets a specification statement names only its stable `s-xxxxxx` id and carries no content hash.
* {#s-0y4x9b <m-4c6636@bf72a32} The hash-free target form applies to statement roots, pointer targets, `@proves`, `@implements`, test-implementation references, `@guards`, observation-entry targets, and every other Concord relationship whose target type is `s`.
* {#s-3b2fc6 <m-4c6636@bf72a32} Concord uses the unique statement id to resolve a specification relationship; changing statement text requires replacing the statement with a new id under `specs/specification-immutability.md`.
* {#s-9b6a12 <m-4c6636@bf72a32} Hashes on links to artifact types other than `s` keep the behavior defined for those artifact types; this change removes only hashes from links whose target is a specification statement.

## Resolution and diagnostics

* {#s-bdf164 <m-4c6636@bf72a32} A specification relationship resolves when its target is syntactically valid and its bare `s-xxxxxx` id names exactly one active specification statement.
* {#s-efa04a <m-4c6636@bf72a32} If no active statement holds a well-formed `s-xxxxxx` target, Concord reports a dangling specification reference with the source file, line, relationship kind, and missing id; a replacement statement does not resolve the old id.
* {#s-31sdut <arch,m-4c6636@bf72a32} `concord validate` refuses any dangling or malformed reference to a specification statement, whether the relationship appears in a specification, source file, test file, `.concord` sidecar, or observations file.
* {#s-1d32a9 <m-4c6636@bf72a32} During the compatibility period, `concord diagnostics` may additionally identify an accepted stamped reference as legacy syntax or legacy stale syntax, but the reference's target identity is its `s-` id alone.
* {#s-4f3e10 <m-4c6636@bf72a32} After the compatibility period, validation reports `s-xxxxxx@hhhhhhh` as malformed legacy syntax and reports a bare reference to an absent id as dangling; it does not report a hash-based stale-link category for specification relationships.

## Remapping and generated output

* {#s-60d2be <m-4c6636@bf72a32} `concord remap` may remove a legacy hash suffix from an `s` target during the compatibility period, but it preserves the target statement id and does not assign or recalculate statement, implementation-group, or test-unit identities as part of that rewrite.
* {#s-68ab71 <m-4c6636@bf72a32} Remapping a legacy stamped `s` target changes only that target's textual suffix; all other ids, marker text, relationships, and source content remain byte-for-byte unchanged.
* {#s-48f05a <m-4c6636@bf72a32} A generated link-proposal report identifies its specification target by bare `s-` id; if a proposal needs a content hash to detect that its evidence changed, that hash is separate evidence metadata and is never parsed as part of the target id.
* {#s-a26d95 <m-4c6636@bf72a32} The tree renders a legacy stamped specification reference as a link labeled by its bare `s-` id, and its destination is the node for that statement.
* {#s-9d7b4a <m-4c6636@bf72a32} Query options that explicitly request statement content hashes may continue returning a hash as query data; that output is not a relationship and must not be appended to an `s-` target.
* {#s-7f2d80 <m-4c6636@bf72a32} If an earlier Concord specification describes hash-qualified specification links or hash-based stale-link behavior, this specification defines their migration and cutoff: legacy checks apply only through 2027-03-11, and the hash-free rules apply starting with releases dated 2027-03-12.
* {#s-010fd2 <m-8z7q2p@494371c} Statement integrity hashes stored by the immutability registry are audit data, not relationship suffixes; they do not participate in target resolution, relationship validity, or link display.

## Legacy-link migration

* {#s-33c561 <m-4c6636@bf72a32} Through 2027-03-11, Concord accepts both the canonical `s-xxxxxx` target and the legacy `s-xxxxxx@hhhhhhh` target in relationships to specification statements.
* {#s-20552a <m-4c6636@bf72a32} During the legacy period, `concord remap` removes the seven-character content-hash suffix from each well-formed specification target and preserves the target id and every source artifact identity.
* {#s-9bf0e6 <m-4c6636@bf72a32} During the legacy period, a hash-qualified specification link whose target id resolves remains accepted; if its hash differs from the statement's current text hash, Concord reports it as a legacy stale link so the agent can review and remove the suffix.
* {#s-c0f8db <m-4c6636@bf72a32} Starting with releases dated 2027-03-12, Concord no longer parses a hash suffix on a specification target and emits no hash-based stale-link diagnostic for specification references.
* {#s-48b70d <m-4c6636@bf72a32} After the legacy period, a relationship using the removed hash-qualified form is reported as malformed legacy syntax with instructions to remove the suffix while preserving its `s-` id; a bare link to a deleted id remains a dangling reference.

## User-visible output

* {#s-b9q7x3 <m-4c6636@bf72a32} `concord query` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* {#s-d4m8y2 <m-4c6636@bf72a32} `concord diagnostics` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* {#s-e7n2k5 <m-4c6636@bf72a32} `concord validate` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* {#s-f8r3w6 <m-4c6636@bf72a32} `concord spec-coverage` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* {#s-g2v9c4 <m-4c6636@bf72a32} `concord tree` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* {#s-h6k4p9 <m-4c6636@bf72a32} `concord context` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* {#s-d312be <m-4c6636@bf72a32} Concord may continue calculating statement content hashes for cache invalidation or other non-link data, but it does not expose those hashes as part of a specification relationship.
