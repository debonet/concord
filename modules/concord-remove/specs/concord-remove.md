# Concord remove

Statement ids: complete

## Command

* {#s-rm0001 <m-q7f9kd} `concord remove <tag> [<tag> ...]` accepts one or more unique Concord tag identities in one atomic batch; malformed arguments print usage and exit 2 without changing files.
* {#s-rm0002 <m-q7f9kd} Every requested tag resolves through the parsed project index to exactly one artifact with an unambiguous complete source span; unknown, duplicate, ambiguous, invalid, overlapping, or sidecar-backed spans refuse the entire batch without changing project files.
* {#s-rm0003 <m-q7f9kd} Before deleting any requested tag, Concord checks all indexed relationships and references to it, including specification roots and inclusions, pointers, implementation and test relationships, test proofs and guards, guidance references, and motive supersession. A reference blocks removal unless its source tag is also requested for removal in the same batch; references from untagged files also block removal.
* {#s-rm0004 <m-q7f9kd} A blocked removal reports each surviving source tag or source file, relationship kind, and location, and directs the caller to detach or retarget the relationship before retrying.
* {#s-rm0005 <m-q7f9kd} A successful removal deletes each selected tag and its complete parser-assigned payload bytes, leaves all unrelated bytes and files unchanged, and reports each removed tag with its original file and line range.
* {#s-rm0006 <m-q7f9kd} Before writing, `concord remove` stages every resulting file and verifies that each requested identity is absent and every unrequested parsed artifact retains its identity and immutable payload; it then replaces all changed files transactionally, restoring originals if replacement fails.
* {#s-rm0009 <m-q7f9kd} References between tags in the requested removal set do not block the batch because their source and target disappear together; every reference from outside that set blocks removal until it is detached or retargeted.
* {#s-ne9m4v <m-q7f9kd} After a successful file replacement, `concord remove` invalidates parsed-source cache entries for every changed file and queues those files and removed tag identities for incremental validation; a cache or dirty-worklist failure restores the original files and reports failure.
