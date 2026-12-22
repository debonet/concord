# Parser Module Inventory

Statement ids: complete

* {#s-8v2n6f <arch} `faParserModuleBytes(sDirRoot)` returns an ordered array of source-byte strings for every Concord module whose behavior can change parsed artifacts, source locations, language readings, relationship resolution, sidecar overlays, cache parsing, or dependency parsing.
* {#s-7r4m1c <arch} The inventory order is stable for identical package contents, and changing any included module's source bytes changes the returned array.
* {#s-5h9q2w <arch} `parse-cache` uses `faParserModuleBytes(sDirRoot)` as the default parser-rule input to `fsFingerprintParser`; callers may provide `aParserModuleBytes` explicitly to override the default inventory.
