# Implementation Identity Syntax

Statement ids: complete

* {#s-83jz6m <arch} For code sources, implementation-identity parsing recognizes `#im-` markers only at offsets reported by the selected language reader's `ftComments(aFile)`; a missing or null reader yields no comment offsets. Sidecar sources bypass comment-offset filtering, and HTML sources use no comment-offset filter.

## Dependencies

* `specs/language-readers.md` defines comment offsets for code sources.
* `specs/sidecar-source-mapping.md` defines virtual sidecar sources and their locations.
* `specs/artifact-markers.md` defines persistent implementation-group identity marker syntax.
