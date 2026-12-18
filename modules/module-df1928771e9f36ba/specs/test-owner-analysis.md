# Test owner analysis

Statement ids: complete

## Purpose

Derive specification ownership for test files from their explicit owner lines and linked test behavior.

## API

* {#s-85c4a1 <arch} `faOwnership(vaTestParsed, asPathSpec)` returns `{vsPathNoOwner, vaUnresolved, vaRemovable}`; the first field lists non-full test files without a file-level owner, and the remaining fields contain unresolved and removable test-owner records.
* {#s-14d9bc <arch} `faOwnershipScoped(aOwnership, asPathScope)` returns the same three fields filtered to `asPathScope`, with `null` including all paths.
* {#s-s7wgz7 <arch,m-154s6w} A test file's derived owners are the specs holding statements proved by test calls overlapping resolving `@proves` regions. Its explicit owner lines remain valid for files without proof-derived owners; when proof regions derive every test's owners, file-level owner lines do not change them and are reported as removable. 
* {#s-n7deu7 <arch} A test file whose test calls all have proof-derived owners is never reported as having no owner line, and each of its owner lines is reported as removable.
* {#s-aku8n2 <arch} **A spec's test files.** A test file holding a guard line
  naming one of a spec's statements is one of that spec's test files.
* {#s-2ca1f7 <arch} `fasIdStmtForSpec(aModel, sPathSpec)` returns the `Set` of statement ids marked in the named spec; `fasPathNaming(vaTestParsed, sPathSpec)` returns test paths whose owners include that spec; `fasPathLinking(vaLink, asIdStmt)` returns paths for links naming any id in the set.
* {#s-0pez47 <arch} With a spec-path argument, list (41) includes only resolving legacy test-unit links whose test file is owned by that spec; without an argument, it includes links across the whole project.

## Dependencies

* `specs/test-source-relations.md` supplies the source-overlap relationships used to derive owners from proofs.
* `specs/test-proof-resolution.md` supplies resolving proof records and their effective statements.
