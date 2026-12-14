# Diagnostic finding lists

Statement ids: complete

## Purpose

Project indexed relationship findings into the named lists consumed by analysis and diagnostics.

## API

* {#s-2d9c1a <arch} `faTypeLists(aModel, aRoots)` returns `{vaSupersessionBad, vaObsoleteSpec, vaDangling, vaUnused, vaUnderived, vaRuling, vaFollowsBad, vaUncited, vaNoCode, vaNoImplementation, vaStatusConflict, vaNoTestedBy, vaNoTestUnit, vaLegacyTestedBy, vaLegacyTestUnit, vaTestIdentityBad, vaImplementationIdentityBad, vaCodeRefBad, vaSideBad, vaImplements, vaProblem}`.

## Dependencies

* `specs/relationship-index.md` defines the model whose finding records are projected.
