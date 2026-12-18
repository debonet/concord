# Statement finding analysis

Statement ids: complete

## Purpose

Derive statement-level and scope-filtered findings from the indexed relationship model.

## API

* {#s-5k8w2d <arch} The statement-finding analysis exposes `faStatements` and `faStatementsScoped` as its provider boundary; it returns finding records and does not format command output.
* {#s-337iwc <arch} `faStatements(aModel)` returns all `faTypeLists(aModel, aRoots)` fields plus `{fbSatisfied, vaStmt, vaRootBad, vaRoot, vaArch, vaRederive, vaUnstamped, vaMarkerBad, vaUnproved, vaLinkBad, vaStale, vaUnbacked, vaStaleSibling, vaIncomplete, vaPlaceholder, vaFenceUnclosed, vaUnitTestStructureBad}`; it obtains `vaMarkerBad` from `artifact-marker-validation.fvaMarkerBad(aModel)`.
* {#s-d3148c <arch} `faStatements(aModel)` obtains `vaUnitTestStructureBad` from `fvaUnitTestStructureBad(aModel)` in unit-coverage-analysis; this structural finding is distinct from test-identity findings.
* {#s-c3fd10 <arch} `faStatementsScoped(aStatementList, aScope, aModel)` preserves every key of `faStatements` and adds `vaFileWide` and `vaLegacyTestUnit`; it filters `vaTestIdentityBad` and `vaUnitTestStructureBad` by scoped test paths, leaves `vaImplementationIdentityBad` and `vaSupersessionBad` unfiltered, leaves `vaSideBad` empty, and applies each other array's owning specification, test, or path scope.
* {#s-0c4ef8 <arch} `fvaUnprovedForModel(vaStmt, asIdProved, asMarkerRoot)` returns statement markers absent from both the proved-id set and marker-root set; `fasMarkerSatisfiedOwn(aModel, aLines)` returns a `Set` of valid `p` and `g` markers without bad targets, valid used definitions, and passed checks.
* {#s-xfu66l <arch} `fvaStmtForModel(aModel)` returns the model's `s` markers with non-null `sId` that resolve uniquely in `aModel.avaMarkerForId`.

## Dependencies

* `specs/relationship-index.md` defines the indexed model consumed by statement finding.
* `specs/diagnostic-finding-lists.md` defines the type-list projection included in the statement findings.
* `specs/specification-roots.md`, `specs/specification-analysis.md`, and `specs/unit-coverage-analysis.md` define the root, completeness, and unit-coverage providers used by statement finding.
* `specs/artifact-marker-validation.md` defines marker-validation records included in statement findings.
