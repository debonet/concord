# Specification link remapping

Statement ids: complete

## Purpose

Rewrite legacy specification-link forms while preserving their stable target identities.

## API

* {#s-7ty0x7 <arch} `fvsLineAssignTestSpecificationLinks(reader, aModel)` returns rewritten source lines and writes eligible test specification-link changes through the reader.

## Dependencies

* `specs/specification-links.md` defines the canonical and legacy specification-link forms and their compatibility period.
* `specs/project-source-reading.md` defines the reader boundary for writing eligible source changes.
