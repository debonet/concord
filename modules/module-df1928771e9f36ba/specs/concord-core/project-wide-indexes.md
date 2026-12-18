# Project-wide source indexes

Statement ids: complete

## Index layers

* {#s-057fc5 <m-9cpj4x} Project-wide commands use the configured project relationship model as their shared parsed index; that model contains parsed artifact records, resolved cross-file relationships, and project-wide aggregates.
* {#s-1222cf <m-9cpj4x} Source discovery and freshness checking determine the current configured file paths and compare each file, paired sidecar, settings file, relevant directory, and parser fingerprint with the persistent index metadata without reading unchanged source-file contents.
* {#s-5cd458 <m-9cpj4x} The parsed-source cache stores reusable raw text and per-file parsed records under the current source-file size, modification time, sidecar inputs, settings, language-reader configuration, and parser fingerprint.
* {#s-e9df70 <m-9cpj4x} A cache hit supplies indexed source text and parsed records without reading or reparsing that unchanged source file; a missing, changed, or incompatible entry reads and parses only the affected file.
* {#s-6cb339 <m-9cpj4x} After additions, changes, or deletions, Concord updates the affected per-file records, removes deleted-file records, and recomputes cross-file relationships and project-wide aggregates over the complete set of current indexed records.
* {#s-3a22d5 <m-9cpj4x} If freshness cannot be established safely, Concord does not use stale records: it rebuilds the necessary index data from source files and continues with that complete index, or reports the failure.

## Commands and raw-file boundaries

* {#s-4be2d1 <m-9cpj4x} `diagnostics`, `validate`, `query`, `tree`, `find-conflicts`, `review-content`, `migrate link-refine`, `migrate test-refine`, `validate-modules`, and `migrate link-propose` query a current shared relationship model; they do not reread unchanged indexed source files to perform their project-wide checks.
* {#s-ca0ee9 <m-9cpj4x} `get` and `find` query the persistent tag-location index; when its freshness metadata identifies changed files, they update entries for those files and remove entries for deleted files before resolving requested tags.
* {#s-84263e <m-9cpj4x} Diagnostics and validation may read current settings, integrity ledgers, module maps, observations, and other policy state they verify; those reads do not cause unchanged source files to be reread.
* {#s-4e2e49 <m-9cpj4x} A coverage measurement reads or executes the source and test inputs required to collect fresh execution evidence; its relationship attribution queries the shared parsed model, and coverage reports use the indexed links plus the recorded measurement.
* {#s-126b1d <m-9cpj4x} Source discovery may enumerate configured directories and inspect file metadata on each invocation to detect additions, removals, renames, and changed inputs; unchanged file contents are obtained from the source index rather than the filesystem.
* {#s-375f4f <m-9cpj4x} A newly discovered or metadata-changed extensionless file may be read to determine its language from its shebang; an unchanged indexed file reuses its previously established reading classification.

## Rebuild and verification

* {#s-55c4ab <m-9cpj4x} `concord clean` removes the parsed-source and tag-location indexes; the next project-wide command rebuilds the required index from the current configured files.
* {#s-rm0013 <m-c4n8zp} A Concord command that successfully mutates indexed source artifacts clears the parsed-source, tag-location, and relationship-index caches before returning, ensuring later commands rebuild from the changed files.
* {#s-b80636 <m-9cpj4x} To verify index-backed results against a full rebuild, record the command's output, run `concord clean`, rerun the same command, and compare its output and exit status; a full rebuild reads current source files and reconstructs all file records and cross-file aggregates.
* {#s-2541a9 <m-9cpj4x} Concord's source-index freshness, cache-hit, changed-file, deleted-file, fallback, and full-rebuild behavior is covered by tests that count raw source-file reads and verify cross-file relationships after updates.

## Dependencies

* `specs/parse-cache.md` defines persistent per-file source-text and parsed-record caching.
* `specs/project-relationship-context.md` defines project context construction and relationship aggregation.
* `specs/tag-retrieval.md` defines the persistent tag-location index used by `get` and `find`.
* `specs/spec-coverage.md` defines fresh coverage measurements and reports.
