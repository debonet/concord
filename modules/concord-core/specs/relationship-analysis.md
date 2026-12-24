# Relationship analysis

Statement ids: complete

## Purpose

Derive diagnostic findings and scoped relationship maps from the shared Concord index.

## API

* {#s-4f83ad <m-x6ducn} `faCreateAnalysis({faOwnership, faStatements, fasIdStmtForSpec, fasPathNaming, fasPathLinking, faStatementsScoped, faOwnershipScoped, fbCompleteSpec, faUnlinkedForCalls, fbInScope, faObsLists})` returns `faAnalysis(aModel)` and `faMapForModel(aModel, aAnalysis, sPathSpec?)`.
* {#s-6jnd02 <m-x6ducn} `faAnalysis(aModel)` derives the reportable relationship findings from an indexed model; `faMapForModel` returns the whole-project map or the map scoped to the optional specification path.
* {#s-bidtiq <m-x6ducn} Analysis returns data and does not format command output, read command-line arguments, or mutate project artifacts.
* {#s-9dx04f <arch} `faCreateAnalysis` composes statement-finding, ownership, completeness, unlinked-call, and observation providers into the whole-project and scoped analysis interfaces.
* {#s-nb9o4b <arch} A motive is never reported as an
  unproved statement.
* {#s-4a03d8 <arch} `fbCompleteSpec(aModel, sPathSpec)` reports whether the named spec is complete, and `fbInScope(asPathScope, aEntry)` tests whether an entry is in scope, with `null` matching all paths.
* {#s-cf834b <arch} `faAnalysis(aModel)` returns `{aOwnership, aStmtList}`; `faMapForModel` returns the ownership fields `{vsPathNoOwner, vaUnresolved, vaRemovable}`, every `faStatements` field, `vaFileWide`, `bScoped`, `bComplete`, `{cTestRead, cUnlinked, vaUnlinkedFile}`, and observation fields `{bObs, vaObsBad, vaCitationDangling, vaObsLike}`; an unscoped result also includes the remaining observation fields supplied by the observation analysis.
* {#s-q8n4cz <arch} `faCreateAnalysis` receives `faStatements` and `faStatementsScoped` from statement-finding-analysis, and `faUnlinkedForCalls` from test-proof-resolution.
* {#s-a3fn9p <arch} `faMapForModel` combines scoped statement findings, including the diagnostic type-list projection, with code-line relationship findings already present in the indexed model.

## Dependencies

* `specs/relationship-index.md` defines the model consumed by analysis.
* `specs/statement-finding-analysis.md` supplies statement findings and scope-filtered statement lists.
* `specs/code-line-relationship-analysis.md` defines the line-level findings consumed from the indexed model.
* `specs/diagnostic-finding-lists.md` defines the type-list projection included by statement-finding analysis.
* `specs/test-owner-analysis.md` supplies test ownership findings.
* `specs/specification-roots.md`, `specs/specification-analysis.md`, and `specs/unit-coverage-analysis.md` define root, completeness, and unit-coverage findings supplied to analysis.
* `specs/motive-ruling-analysis.md` and `specs/guidance-reference-analysis.md` define the ruling and guidance-reference records included in the findings.
* `specs/implementation-reference-parsing.md` and `specs/implementation-reference-resolution.md` define the parser and resolved-reference providers used to build the indexed model.
* `specs/test-proof-resolution.md` defines the unlinked-call count consumed by analysis.
* `specs/diagnostic-rendering.md` defines the boundary that renders analysis output.

    * {#s-trjdbr <m-xjun0a} A guidance line's area is the spec holding it, so
  the guidance for one audience in one area is the `g` lines of one spec
  whose audience list holds that label.

