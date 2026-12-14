# CSS language reading

Statement ids: complete

## Purpose

Specify the CSS reader's source-level dependency candidates.

## Observable Behaviour

* {#s-py0bhu <arch} The CSS language reader returns dependency candidates as source-level references without resolving them to project paths.

## Dependencies

* `specs/language-readers.md` defines the shared reader interface.
* `specs/language-registry.md` defines path-based reader selection.
* `specs/artifact-markers.md` defines language-aware code-reference comment recognition.
