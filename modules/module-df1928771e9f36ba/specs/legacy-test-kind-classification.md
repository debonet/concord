# Legacy test kind classification

Statement ids: complete

## Purpose

Classify legacy test identities only when their relationship evidence establishes a test kind.

## API

* {#s-gq57is <arch} `fsInferredLegacyTestKind(aModel, aCall, sTestPath)` returns a legacy test kind only when relationship evidence supports one; it does not infer a kind from a test name or location.
* {#s-0gndvz <m-c7c59d} An unresolved legacy `#t-` marker remains readable during migration.
* {#s-8efsh0 <m-c7c59d} `concord validate` reports an unresolved legacy `#t-` marker as requiring classification.

## Dependencies

* `specs/test-identity-analysis.md` defines the parsed legacy marker and explicit kind information.
* `specs/test-identity-remapping.md` defines how classified legacy markers are migrated.
