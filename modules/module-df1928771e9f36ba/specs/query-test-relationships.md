# Test relationship queries
Statement ids: complete

## Purpose

Report the test relationships associated with a specification identity.

## Observable Behaviour

* {#s-qr72mj <arch} **Queries.** `--sid <id>` lists, after the link lines, one
  line per guard group naming the id, giving the file, directive line, owned source range, recorded hash, whether it is stale, and the word `guard`. 

## Dependencies

* `specs/command-architecture.md` assigns targeted relationship lookups to `concord query`.
* `specs/test-proof-resolution.md` defines resolved test proof and guard relationships.
