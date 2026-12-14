# Relationship model

Statement ids: complete

## Purpose

* {#s-v7n4cz <arch} Build the shared relationship model from source records supplied by the project relationship context; the model does not discover or read project files.

## API

* {#s-zbqk19 <m-x6ducn} `faModel` accepts a dependency object with `vaSpec`, `vaTest`, optional `vaCiter`, `vaGuided`, `vaSideBad`, `vaRecord`, `fbExists`, `aFiles`, `aObsInput`, `aParseCache`, and `sDirRoot` fields, and returns the indexed relationship model.
* {#s-5m8c2v <arch} The `faModel` dependency object may also include an optional `aProviders={}` object supplying focused relationship-analysis providers.
* {#s-2d061f <arch} The returned model exposes parsed test records as `vaTestParsed`, which migration operations may consume without reparsing source files.
* {#s-gpjrnd <m-x6ducn} The model resolves artifact identities and references and exposes relationship data without rendering reports or writing project files.
* {#s-7dp3ka <arch,m-b4h874} `faModel` receives the `test-source-relations`, `test-identity-analysis`, `test-proof-resolution`, `specification-roots`, `specification-inclusion-expansion`, `specification-statements`, `artifact-target-resolution`, `human-check-analysis`, `implementation-region-index`, `implementation-reference-resolution`, and `misplaced-reference-analysis` providers through its dependency object and composes their results into the indexed relationship model; provider behavior remains in its owning responsibility specs.
* {#s-68vt2k <arch} The relationship-model composition applies specification inclusion expansion to parsed specification records, resolves test proof and test-implementation relationships for parsed test records, and adds misplaced-reference findings from source records before exposing the indexed model.
* {#s-yq6p2f <arch} The relationship model may use its configured language registry to parse caller-supplied source records; project source discovery and configured file reads belong to the project relationship context.

## Dependencies

* `specs/artifact-parsing.md` defines parsing into records; the artifact Markdown-structure and reference-syntax providers supply the parser's structural and syntax operations.
* `specs/artifact-markers.md` defines the artifact identities and relationship references resolved by the index.
* `specs/artifact-model.md`, `specs/artifact-markers.md` and `specs/human-checks.md` define the requirements implemented by the injected providers; each provider interface is defined by its responsibility specification.
* `specs/relationship-analysis.md` defines analysis of the indexed model; `specs/artifact-remapping.md` defines the separate write layer.
* `specs/specification-roots.md` and `specs/specification-analysis.md` define root relationships and specification completeness records consumed by analysis.
* `specs/test-proof-resolution.md`, `specs/specification-inclusion-expansion.md`, and `specs/misplaced-reference-analysis.md` define the providers that enrich parsed artifacts with proof, inclusion, and placement relationships.
* `specs/project-relationship-context.md` defines the context factory that constructs parsed inputs for this model.
