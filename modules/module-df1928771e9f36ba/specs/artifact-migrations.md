# Artifact migrations

Statement ids: complete

## Purpose

Provide explicit, behavior-preserving transformations of Concord project artifacts.

## Observable Behaviour

* {#s-mig028 <m-moti11} `concord migrate strip-motive-hashes` is a one-time migration command that programmatically removes legacy seven-hex content-hash suffixes from motive references; it is not part of routine `concord remap`.
* {#s-mig029 <arch} `concord migrate strip-motive-hashes` scans text files under the project root, excluding `.git`, `node_modules`, `tmp`, `coverage`, `dist`, and `build`; it preserves all other bytes, identities, and text and reports changed file and reference counts.
* {#s-mig030 <arch} `concord migrate strip-motive-hashes` verifies the specification integrity baseline before changing files, then preserves the baseline while updating only statement hashes whose canonical roots changed solely because a legacy motive-reference hash was removed.
* {#s-mig031 <arch} `concord migrate strip-motive-hashes` protects exact human motive text, is atomic per changed file, and is idempotent so a project may rerun it during the migration period.

## API

* {#s-618f2a <arch} `faSplitParts()` imports `faModel` from relationship-index, `IdMinter` and `fasBodyTaken` from artifact-id-minting, `faInputForReader` from project-source-reading, and hashing, normalization, line-offset, and part-list parsing capabilities from their responsibility modules; it returns `{fzSplitParts}` and accepts no generic dependency object.
* {#s-f023bd <arch} Split-parts parsing consumes the parsed test records in the relationship model created from `faInputForReader`; it does not construct a second parser or reparse test source.
* {#s-1f3a78 <arch} The split-parts migration keeps its part-marker parser private; it accepts only a non-null part list on an `s` marker when every comma-separated label matches `[a-z0-9-]+` and the labels are unique.
* {#s-ca36ms <m-x6ducn} The split-parts operation transforms indexed statements and their references while preserving every existing stable statement, test-unit, and implementation-group identity not explicitly replaced by the migration contract.
* {#s-ukzuiq <m-x6ducn} A migration operation returns proposed or applied artifact changes and associated command output; it does not become an alternate diagnostics, query, validation, or remapping command.
* {#s-1k8w4c <arch} The `migrate` command imports the split-parts migration operation directly; the artifact-migration library does not expose a generic operation registry.

## Dependencies

* `specs/relationship-index.md` defines the indexed input consumed by migration operations.
* `specs/artifact-parsing.md`, `specs/artifact-id-minting.md`, `specs/source-text-utilities.md`, and `specs/project-source-reading.md` define the parsing, identity, line-offset, and reader capabilities used by split-parts migration.
* `specs/command-architecture.md` assigns artifact transformations and link refinement to `migrate`.
* `specs/motive-integrity.md` defines the durable motive hash ledger and the integrity constraints for this migration.
