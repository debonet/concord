# Command architecture

Statement ids: complete

* {#s-g6p3b8 <m-mv2b7q} `move` owns deterministic, batched movement of indexed tags and their parsed payload spans between files, as defined by `specs/concord-move.md`.
* {#s-rm0011 <m-q7f9kd} `remove` owns deterministic, batched deletion of indexed tags and their parsed payload spans after confirming no surviving artifact refers to them, as defined by `specs/concord-remove.md`.

## Removed command transition

