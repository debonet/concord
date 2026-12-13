# Persistent implementation-group identities

{#m-msemdh} USER: "Change #im- implementation-group identities so Concord generates each ID once and persists it with the group. Generate it from the group’s creation location plus a timestamp or nonce, then keep that ID unchanged when the file or group moves. Do not recalculate it from the group’s current path or line range.

Specify how reamp assigns placeholder IDs, how the checker associates an ID with exactly one @implements group and detects duplicates or misplaced IDs, and how inline comments and .concord sidecars carry it without changing the group’s scope. Define a backward-compatible migration that materializes the current ID for each existing synthetic group before later edits can change its location-derived value.

Update the tree, get/find, modularization reports, tests, and documentation. First update the specs, then implement from those specs. Run the full test suite and Concord validation."
