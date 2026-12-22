# Test owner analysis

Statement ids: complete

## Purpose

Derive specification ownership for test files from their explicit owner lines and linked test behavior.

## API

* {#s-aku8n2 <arch} **A spec's test files.** A test file holding a guard line
  naming one of a spec's statements is one of that spec's test files.
* {#s-2ca1f7 <arch} `fasIdStmtForSpec(aModel, sPathSpec)` returns the `Set` of statement ids marked in the named spec; `fasPathNaming(vaTestParsed, sPathSpec)` returns test paths whose owners include that spec; `fasPathLinking(vaLink, asIdStmt)` returns paths for links naming any id in the set.
* {#s-0pez47 <arch} With a spec-path argument, list (41) includes only resolving legacy test-unit links whose test file is owned by that spec; without an argument, it includes links across the whole project.

## Dependencies

* `specs/test-source-relations.md` supplies the source-overlap relationships used to derive owners from proofs.
* `specs/test-proof-resolution.md` supplies resolving proof records and their effective statements.
