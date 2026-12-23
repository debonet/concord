# Specification Links

Statement ids: complete

* 

{#s-010fd2 <m-8z7q2p} Statement integrity hashes stored by the immutability registry are audit data, not relationship suffixes; they do not participate in target resolution, relationship validity, or link display.

## Legacy-link migration

* {#s-20552a <m-4c6636} During the legacy period, `concord remap` removes the seven-character content-hash suffix from each well-formed specification target and preserves the target id and every source artifact identity.
* {#s-31sdut <arch,m-4c6636} `concord validate` refuses any dangling or malformed reference to a specification statement, whether the relationship appears in a specification, source file, test file, `.concord` sidecar, or observations file.
* {#s-48f05a <m-4c6636} A generated link-proposal report identifies its specification target by bare `s-` id; if a proposal needs a content hash to detect that its evidence changed, that hash is separate evidence metadata and is never parsed as part of the target id.
* 
* {#s-60d2be <m-4c6636} `concord remap` may remove a legacy hash suffix from an `s` target during the compatibility period, but it preserves the target statement id and does not assign or recalculate statement, implementation-group, or test-unit identities as part of that rewrite.
* {#s-68ab71 <m-4c6636} Remapping a legacy stamped `s` target changes only that target's textual suffix; all other ids, marker text, relationships, and source content remain byte-for-byte unchanged.
* {#s-9d7b4a <m-4c6636} Query options that explicitly request statement content hashes may continue returning a hash as query data; that output is not a relationship and must not be appended to an `s-` target.
* {#s-b9q7x3 <m-4c6636} `concord query` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* {#s-d312be <m-4c6636} Concord may continue calculating statement content hashes for cache invalidation or other non-link data, but it does not expose those hashes as part of a specification relationship.
{#s-f8r3w6 <m-4c6636} `concord spec-coverage` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.
* 
* 
