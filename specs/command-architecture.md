# Concord command ownership

Statement ids: complete

## Purpose

Define the public command surface and the module interfaces that connect commands to Concord's shared artifact model.

## Canonical command ownership

* {#p-3mqhr4 >modules/module-df1928771e9f36ba/specs/project-source-reading.md} Configured artifact discovery, source access and composed reader methods.
* {#p-qfz1q7 >modules/module-df1928771e9f36ba/specs/artifact-parsing.md} Language-aware parsing of source records into typed artifact records.
* {#p-8n43ci >modules/module-df1928771e9f36ba/specs/relationship-index.md} Aggregation of parsed artifact records into the shared relationship model.
* {#p-5v8c1q >modules/module-df1928771e9f36ba/specs/project-relationship-context.md} Construction of the configured project reader and relationship context.
* {#p-jx7m2w >modules/module-df1928771e9f36ba/specs/relationship-analysis.md} Analysis and project or per-spec map composition.
* {#p-vw2bzs >modules/module-df1928771e9f36ba/specs/diagnostic-rendering.md} Rendering diagnostic sections and reports.
* {#p-2r7h1q >modules/module-df1928771e9f36ba/specs/validation-policy.md} Gate policy and refusal selection.
* {#p-4m8y3x >modules/module-df1928771e9f36ba/specs/artifact-remapping.md} ID and reference migration operations used by `remap`.
* {#p-j5c8rx >modules/module-df1928771e9f36ba/specs/specification-record-recovery.md,modules/module-df1928771e9f36ba/specs/specification-integrity-writer.md} Retired-record recovery and atomic integrity-ledger writes used by `remap`.
* {#p-u8n9gq >modules/module-df1928771e9f36ba/specs/parse-cache.md} Parsed-source cache reuse, invalidation and clearing.
* {#p-6h2w5e >modules/module-df1928771e9f36ba/specs/artifact-migrations.md} Project artifact transformations supplied to `migrate`.
* {#p-baf7d2 >modules/module-df1928771e9f36ba/specs/tag-retrieval.md} Indexed tag content and source-location lookups used by `get` and `find`.
* {#p-91c4ad >modules/module-df1928771e9f36ba/specs/query-id-problems.md,modules/module-a8976e5bcf0afaf4/specs/query-observation.md,modules/module-df1928771e9f36ba/specs/query-state-transitions.md,modules/module-df1928771e9f36ba/specs/query-check-target-hashes.md,modules/module-df1928771e9f36ba/specs/worklist-page-rendering.md} Focused query error, observation, verdict, check-hash and worklist rendering capabilities.

* 