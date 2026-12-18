# Code line relationship analysis

Statement ids: complete

## Purpose

Resolve implementation-source relationships and derive their line-level findings.

## API

* {#s-n4cy8b <arch} `faLines(aModel, aEnv, aProviders={})` returns `{hasher, vaDefinition, vaTarget, vaCheck, vaFollows, vaCodeRef, vaImplements, vaTestedBy, vaChecks, vaCodeRefBad, vaNoImplementation, vaStatusConflict, vaNoTestedBy, vaLegacyTestedBy, vaNoTestUnit, vaNoChecks, asMarkerSatisfiedOwn}` and obtains resolved code references through `fvaCodeReferenceResolved` from implementation-reference-resolution.

## Dependencies

* `specs/relationship-index.md` defines the indexed model consumed by code-line relationship analysis.
* `specs/implementation-reference-parsing.md` and `specs/implementation-reference-resolution.md` define the parser and resolved-reference provider consumed by code-line relationship analysis.
* `specs/artifact-target-resolution.md` and `specs/artifact-target-hashing.md` define target resolution and identity providers.
* `specs/human-check-analysis.md`, `specs/guidance-reference-analysis.md`, `specs/unit-coverage-analysis.md`, `specs/specification-definitions.md`, and `specs/specification-statements.md` define the other injected finding providers.
