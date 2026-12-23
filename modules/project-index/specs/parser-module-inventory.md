# Parser Module Inventory

Statement ids: complete


* {#s-6h2r9x <arch} The parser inventory recursively searches every module `scripts/` directory and nested `scripts/` directory for selected parser source files, so source moved into a nested responsibility directory remains part of cache fingerprints.
* {#s-7m4p2q <arch} The parser inventory returns each selected parser file once in normalized lexical path order, including selected language-reader files found in nested directories.
* {#s-v4m8q2 <arch} While locating nested module `scripts/` directories, the parser inventory does not descend into `.git`, `coverage`, `node_modules`, or `tmp` directories, so transient or vendored trees do not enter parser fingerprints.

## Dependencies

* `specs/parse-cache.md` defines the parsed-source cache fingerprint that consumes this inventory.
* `specs/tag-retrieval.md` defines tag-index invalidation that consumes this inventory.
* {#s-8v2n6f <arch} `faParserModuleBytes(sDirRoot)` returns an ordered array of source-byte strings for every Concord module whose behavior can change parsed artifacts, source locations, language readings, relationship resolution, sidecar overlays, cache parsing, or dependency parsing.
* {#s-7r4m1c <arch} The inventory order is stable for identical package contents, and changing any included module's source bytes changes the returned array.
* {#s-5h9q2w <arch} `parse-cache` uses `faParserModuleBytes(sDirRoot)` as the default parser-rule input to `fsFingerprintParser`; callers may provide `aParserModuleBytes` explicitly to override the default inventory.
