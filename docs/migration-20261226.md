# Migration 2026-12-26: versioned coverage measurements

This migration applies when a project updates to a Concord release that requires schema-versioned persisted cache records.

Coverage measurements written by earlier releases do not declare a schema version. Concord no longer reads them as completed or reusable measurements. Run `concord spec-coverage` once to create a current full measurement before using coverage reports, queries, incremental test runs, or validation. If the command reports that an old measurement is unavailable or incompatible, this full run is the repair.

No source files, artifact IDs, module maps, or project settings need to change. `concord clean` may remove old cache data, but it is not required: the next full measurement replaces the old coverage record. Parsed-source, tag-index, and incremental-run caches carry their own schema versions and freshness fingerprints; Concord rebuilds data whose version or inputs are not current.
