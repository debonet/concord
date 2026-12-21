# Parsed-source cache

Statement ids: complete

## Purpose

Reuse parsed project-source data while invalidating entries when their recognized inputs change.

## API

* {#s-mc9anz <m-r7qm94} **Parsed-file cache reuse.** Concord reuses parsed file data between separate invocations when the file's current inputs match those used to create the cache.
* {#s-etnggy <arch,m-r7qm94} **Current inputs.** Every invocation discovers the current files and reads the current project settings; a cached parse is reusable only when the file's recorded size and modification time, the applicable language reading and the checker's parsing rules match those used to create it. In the default fast check, size and modification time are assumed to establish that the contents are unchanged.
* {#s-7tvl91 <arch} A cached parse of a file with a `.concord` sidecar also depends on the sidecar's contents and normalized directive locations; changing that sidecar invalidates the cached parse even when the target file's size and modification time are unchanged.
* {#s-0vnzcm <m-r7qm94} A newly added file under a configured read directory is parsed on the next invocation.
* {#s-abnt7s <m-r7qm94} After a file is renamed, the map includes it only at its current project-relative path.
* {#s-zhg7ac <arch,m-r7qm94} The checker recomputes a statement hash when its normalized text or a resolved inclusion's current hash changes, and may reuse it when both remain unchanged.
* {#s-akhzjv <m-r7qm94} A cached invocation produces the same reports, standard output, standard error, exit status and writes to project specifications, tests and settings as a fresh computation over the inputs recognized as current by the selected cache check.
* {#s-9mxl0a <arch,m-r7qm94} After Concord rewrites a project input, its cached parsed entries for that input and any paired sidecar or target are discarded so a later invocation reparses them; entries for unrelated paths remain reusable.
* {#s-7wq05d <arch,m-r7qm94} A missing, unreadable, corrupt or incompatible cache entry is discarded and recomputed.
* {#s-q3feba <arch,m-r7qm94} A cache read or write failure does not change the checker's result or add cache diagnostics to its output.
* {#s-opw47h <arch,m-r7qm94} Concurrent invocations never read a partially written cache entry.
* {#s-gb47zx <m-r7qm94} An unchanged invocation reuses the parsed data for every unchanged file, and an invocation after one input file's size or modification time changes does not parse unchanged files again.
* {#s-lxo4qe <m-x6ducn} When `.git` is a directory, parsed-source cache files are stored under `.git/concord/cache`; otherwise they are stored under `tmp/concord/cache`.
* {#s-itrb42 <m-x6ducn} `concord clean` removes all cached data for the current project, including entries from older checker fingerprints, and leaves all project data outside that cache unchanged.
* {#s-5fqoo5 <m-x6ducn} `new ParseCache(sDirRoot, sFingerprint)` creates a project-scoped parse cache exposing `fxParse`, `fSave`, and `fInvalidateFile` operations.
* {#s-3x7v9p <arch} `fsFingerprintParser(aConfig)` returns a SHA-256 hexadecimal digest over the Node version, JSON-serialized configuration, and ordered parser-module source bytes; it uses `aConfig.aParserModuleBytes` when supplied, otherwise obtains current bytes from `faParserModuleBytes(aConfig.sDirRoot)`, and any included byte change changes the fingerprint.
* {#s-rm0019 <m-x6ducn} `fClearCache(sDirRoot)` clears all configured parsed-source cache data for that project.
* {#s-ies8q2 <m-x6ducn} Cache entries are an optimization: read, write, missing, corrupt, or incompatible cache data cannot change the project result relative to recomputing from the current recognized inputs.
* {#s-69o630 <m-sjv9gw} `concord clean` can run when the project's settings file is malformed.
* {#s-xo02s8 <arch,m-sjv9gw} `concord clean` writes `concord clean: cache cleared\n` to standard output and exits 0 whether or not the project already has cached data.
* {#s-7wb5lg <arch,m-sjv9gw} A cache-clearing filesystem error writes `concord clean: unable to clear cache: <reason>\n` to standard error and exits 1.
* {#s-3uvhjm <m-x6ducn} The parsed-source cache interface is provided by `scripts/parse-cache.js` and exports `ParseCache` and `fClearCache` with the operations defined above.
* {#s-cs7m2n <m-k8p3qv} `concord clean` also removes persisted incremental test and coverage records and their reusable full-run baseline.
* {#s-yr6v2k <m-k8p3qv} Automatic parser-cache invalidation rebuilds only parsed-source data and preserves completed incremental test and coverage records; `concord clean` is the operation that removes both cache classes.
* {#s-t5w9qf <m-z7q4c2} The dirty worklist is stored under the project Concord cache and is preserved when individual parsed-file entries are invalidated; `concord clean` removes it with the other project caches.
* {#s-c6p2vk <m-z7q4c2} A successful Concord source mutation invalidates parsed records only for changed files and their paired sidecars or targets, preserves the previous relationship snapshot for old-versus-new dependency expansion, and queues changed files and tag identities before returning.
* {#s-k7r5mz <arch,m-z7q4c2} When `.git` is a directory but its cache location is not writable, parsed-source, relationship-index, incremental-coverage, and dirty-worklist records use `tmp/concord/cache`; cache-location fallback does not change validation semantics or suppress a full fallback when required snapshot data is absent.

## Dependencies

* `specs/project-source-reading.md` defines the source records whose parses may be cached.
* `specs/artifact-parsing.md` defines the parse results stored in the cache.
* `specs/command-architecture.md` assigns cache clearing to `clean`.
* `specs/parser-module-inventory.md` defines the shared parser-module source-byte inventory used by parse-cache and tag-retrieval cache fingerprints.
