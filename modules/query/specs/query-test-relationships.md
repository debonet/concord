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





  * {#s-e6bz23 <arch} `--sid <id>` lists each test-implementation group naming the id among the implementation references, giving the file, directive line, owned source range, recorded hash, whether it is stale, and the word `test`.

## Dependencies

* `modules/agent-skill/specs/agent-skill.md` — the settings file declaring the suites whose
  test files it reads, and the one command line every adopting project
  runs it by.

* {#s-b9q7x3 <m-4c6636} `concord query` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.




