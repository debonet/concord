# Module proposals (unlinked)

Statement ids: complete

* {#s-c5b8qd <m-h4v9kx} Accepted module-map schema version 2 stores each module as `id`, `name`, `purpose`, `directory`, and `dependencies`; it does not store artifact-id ownership arrays or ownership fingerprints.
* {#s-d3w9cx <m-h4v9kx} Proposal fingerprints cover the current indexed ownership evidence needed to validate a proposal, but an accepted module map remains current when tags, line positions, or relationships change without changing its declared module roots; the changed relationships are checked by module validation.
* {#s-d9k2w5 <m-h4v9kx} After proposal application, the agent completes structural file relocation and splitting before starting the selected-module worklist; the worklist then records Concord validation before behavior validation.

## Compatibility


