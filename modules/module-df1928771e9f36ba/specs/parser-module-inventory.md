# Parser module inventory

Statement ids: complete

## Purpose

Provide the shared ordered source-byte inventory used to invalidate caches when Concord parsing behavior changes.

## API

* {#s-3p6t8k <arch} The tag-retrieval cache uses the same inventory and ordering when deciding whether cached tag entries were built with current parsing rules.
* {#s-6h2r9x <arch} The parser inventory recursively searches every module `scripts/` directory and nested `scripts/` directory for selected parser source files, so source moved into a nested responsibility directory remains part of cache fingerprints.
* {#s-7m4p2q <arch} The parser inventory returns each selected parser file once in normalized lexical path order, including selected language-reader files found in nested directories.
* {#s-v4m8q2 <arch} While locating nested module `scripts/` directories, the parser inventory does not descend into `.git`, `coverage`, `node_modules`, or `tmp` directories, so transient or vendored trees do not enter parser fingerprints.

## Dependencies

* `specs/parse-cache.md` defines the parsed-source cache fingerprint that consumes this inventory.
* `specs/tag-retrieval.md` defines tag-index invalidation that consumes this inventory.
