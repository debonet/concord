# Specification Links

Statement ids: complete


* {#s-4f3e10 <m-4c6636} After the compatibility period, validation reports `s-xxxxxx@hhhhhhh` as malformed legacy syntax and reports a bare reference to an absent id as dangling; it does not report a hash-based stale-link category for specification relationships.

## Remapping and generated output

* {#s-9bf0e6 <m-4c6636} During the legacy period, a hash-qualified specification link whose target id resolves remains accepted; if its hash differs from the statement's current text hash, Concord reports it as a legacy stale link so the agent can review and remove the suffix.
* {#s-c0f8db <m-4c6636} Starting with releases dated 2027-03-12, Concord no longer parses a hash suffix on a specification target and emits no hash-based stale-link diagnostic for specification references.
