# Migration 2026-12-23: readable module directory names

This migration applies to every Concord-adopting project with an accepted module map. It is not limited to Concord's own source tree. Module ids stay stable identifiers; semantic names are for people, and directory roots are stored filesystem paths. A stored directory root does not change merely because a display name changes.

## Projects with accepted hash-named roots

1. Run `concord migrate module-directories` to inspect the complete proposed migration. Concord derives readable lowercase hyphenated roots from the accepted semantic names, using the current common module parent. Existing readable roots stay where they are.
2. Review collisions, source-root existence, destination occupancy, and dependent-path rewrites. Colliding new slugs receive deterministic numeric suffixes; already accepted readable roots are reserved and never renamed.
3. If the preview reports any missing root, unsafe path, symlink traversal, occupied destination, or ambiguous dependent path, fix that issue and rerun the preview. No part of a rejected preflight is applied.
4. Run `concord migrate module-directories --apply`. The migration updates exact references to old roots in imports, build and test setup, generated-file declarations, sidecars, scripts, and documentation, then updates the accepted module map. It preserves module and artifact ids, immutable specification and motive text, links, and integrity hashes. If immutable text names an old root, Concord retains that path as a compatibility symlink to the semantic root.
5. If interrupted, rerun the same `--apply` command. Concord resumes from its durable migration journal only when current files match the recorded plan. If they do not, it reports the exact manual repair needed and does not continue guessing.
6. Run `concord validate-modules`, the full test suite, and `concord validate`.

Do not rename module directories or edit `.concord/module-map.json` by hand. Projects with already-readable roots do not need to move them. Projects with no accepted map use readable semantic roots on their next `concord propose-modules` workflow.

An accepted map with any hash-named root must complete this migration before the project starts or accepts another modularization proposal. Proposal preview and submission refuse while a legacy hash root remains, so the next module change cannot preserve or extend hash-named roots.

## New module proposals

`concord propose-modules --prompt` asks the model for semantic names and boundaries, not directory paths. Concord derives a safe slug from each new semantic name, validates the root during preview and submission, and stores the accepted root. The proposal application preflights every root and move before applying any change.
