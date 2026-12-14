# Unit test structure analysis

Statement ids: complete

## Purpose

Validate the implementation-region and module cardinality required of unit tests.

## API

* {#s-2e9b6c <arch} `fvaUnitTestStructureBad(aModel)` returns `{sPath, nLine, sProblem}` diagnostics for a `#ut-` test that does not map to exactly one implementation region in exactly one module.
* {#s-zujel9 <arch,m-itacmk} List (40) also reports a `#ut-` unit test linked from no implementation region, more than one distinct implementation region, or a region that belongs to no unique module; it names the test marker and the number or module ambiguity found. `#it-` integration tests are not subject to these unit-test cardinality errors.
* {#s-r3l8q2 <arch} List (40) determines each unit test's implementation-region count and module findings only from implementation groups that satisfy the unit-test cardinality rule in this specification; unrelated groups in the same source file are omitted.
* {#s-28bef2 <m-c7c59d} List (40) reports a `#ut-` unit test whose resolving `@tested-by` links identify anything other than exactly one implementation region in exactly one inferred module; it reports each distinct region or module and refuses validation.
* {#s-f8d5fw <arch} For unit-test cardinality, an implementation group qualifies for a test only when the test has an effective resolving `@tested-by` link to that group and the group's resolved `@implements` statement ids intersect the test's effective `@proves` statement ids; file or line-range overlap by itself does not qualify a group.
* {#s-efynm1 <arch} Unit-test cardinality counts each persistent `#im-` identity once, even when that group implements several statements proved by the test or is reached by repeated links.
* {#s-ndiby3 <arch,m-itacmk} A `#ut-` unit test must be linked by `@tested-by` to exactly one distinct implementation region, identified by the synthetic implementation-region identity, and that implementation region must belong to exactly one inferred module. Repeated links to the same implementation region count once. A unit test may prove multiple specification statements implemented by that one region.

## Dependencies

* `specs/relationship-index.md` provides resolved implementation and test relationships.
* `specs/test-identity-analysis.md` provides stable `#ut-` and `#it-` test identities.
