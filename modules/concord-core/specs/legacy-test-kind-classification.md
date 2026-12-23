# Legacy test kind classification

Statement ids: complete

## Purpose

Classify legacy test identities only when their relationship evidence establishes a test kind.

## API

* {#s-gq57is <arch} `fsInferredLegacyTestKind(aModel, aCall, sTestPath)` returns a legacy test kind only when relationship evidence supports one; it does not infer a kind from a test name or location.
